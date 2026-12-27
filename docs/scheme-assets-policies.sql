-- Proposed policies. Review existing policies and profile-role protections
-- before applying to the intended Supabase project. Does not create a bucket
-- or change bucket visibility.
CREATE POLICY "scheme assets admin insert"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'scheme-assets'
  AND (storage.foldername(name))[1] IN ('andhra-pradesh', 'telangana')
  AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "scheme assets admin delete"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'scheme-assets'
  AND (storage.foldername(name))[1] IN ('andhra-pradesh', 'telangana')
  AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Storage deletion also requires SELECT permission on the object.
CREATE POLICY "scheme assets admin select"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'scheme-assets'
  AND (storage.foldername(name))[1] IN ('andhra-pradesh', 'telangana')
  AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);
