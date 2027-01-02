ALTER TABLE public.restaurants ADD COLUMN photo_path text;

COMMENT ON COLUMN public.restaurants.photo_path IS 'Private Admin Panel photo object path; public restaurant screens do not display it.';

CREATE POLICY "Admins read restaurant photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'restaurant-photos' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins add restaurant photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'restaurant-photos' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins replace restaurant photos"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'restaurant-photos' AND public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (bucket_id = 'restaurant-photos' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins remove restaurant photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'restaurant-photos' AND public.has_role(auth.uid(), 'admin'::public.app_role));