-- Supabase owns identities, passwords and sessions. Application profiles store business roles.
-- Requires Supabase's existing auth.users table; never create/replace it in application SQL.
ALTER TABLE public.profiles ADD CONSTRAINT fk_profile_auth_user
    FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE RESTRICT;
CREATE UNIQUE INDEX idx_profile_email_normalized ON public.profiles (lower(email));

CREATE FUNCTION public.sync_auth_profile() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    IF NEW.email IS NULL OR length(btrim(NEW.email)) = 0 THEN
        RAISE EXCEPTION 'This application requires an email identity' USING ERRCODE='23514';
    END IF;
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.profiles(id, email, full_name, role, status)
        VALUES (NEW.id, lower(btrim(NEW.email)),
            left(coalesce(nullif(btrim(NEW.raw_user_meta_data->>'full_name'), ''), NEW.email), 150),
            'VOLUNTEER', 'ACTIVE');
    ELSE
        UPDATE public.profiles SET email=lower(btrim(NEW.email)) WHERE id=NEW.id;
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.sync_auth_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER se358_auth_profile_created AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.sync_auth_profile();
CREATE TRIGGER se358_auth_email_changed AFTER UPDATE OF email ON auth.users
    FOR EACH ROW WHEN (OLD.email IS DISTINCT FROM NEW.email)
    EXECUTE FUNCTION public.sync_auth_profile();

-- Backfill identities created before installing this schema. Never accept metadata roles.
INSERT INTO public.profiles(id,email,full_name,role,status)
SELECT id, lower(btrim(email)),
    left(coalesce(nullif(btrim(raw_user_meta_data->>'full_name'), ''), email), 150),
    'VOLUNTEER', 'ACTIVE'
FROM auth.users WHERE email IS NOT NULL AND length(btrim(email)) > 0
ON CONFLICT (id) DO NOTHING;
