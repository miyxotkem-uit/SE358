-- HM12 AC02: one optional cover image per campaign, kept out of campaigns so list queries and versions stay light.
CREATE TABLE IF NOT EXISTS campaign_images (
    campaign_id UUID PRIMARY KEY REFERENCES campaigns(id) ON DELETE CASCADE,
    content_type VARCHAR(30) NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
    data BYTEA NOT NULL CHECK (octet_length(data) BETWEEN 1 AND 1048576),
    updated_by UUID NOT NULL REFERENCES profiles(id),
    updated_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL
);

-- Same access model as V6: only the backend (service_role) touches business tables.
ALTER TABLE public.campaign_images ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.campaign_images FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.campaign_images TO service_role;
