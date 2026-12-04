SELECT 'campaigns' AS bang, count(*) AS so_hang, md5(coalesce(string_agg(t::text, E'\n' ORDER BY t::text COLLATE "C"), '')) AS md5 FROM public.campaigns t
UNION ALL
SELECT 'shifts' AS bang, count(*) AS so_hang, md5(coalesce(string_agg(t::text, E'\n' ORDER BY t::text COLLATE "C"), '')) AS md5 FROM public.shifts t
UNION ALL
SELECT 'registrations' AS bang, count(*) AS so_hang, md5(coalesce(string_agg(t::text, E'\n' ORDER BY t::text COLLATE "C"), '')) AS md5 FROM public.registrations t
UNION ALL
SELECT 'attendances' AS bang, count(*) AS so_hang, md5(coalesce(string_agg(t::text, E'\n' ORDER BY t::text COLLATE "C"), '')) AS md5 FROM public.attendances t
UNION ALL
SELECT 'report_snapshots' AS bang, count(*) AS so_hang, md5(coalesce(string_agg(t::text, E'\n' ORDER BY t::text COLLATE "C"), '')) AS md5 FROM public.report_snapshots t
ORDER BY 1;
