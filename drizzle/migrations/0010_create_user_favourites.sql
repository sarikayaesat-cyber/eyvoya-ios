CREATE TABLE public.user_favourites (
  user_id uuid NOT NULL,
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, restaurant_id)
);
GRANT SELECT, INSERT, DELETE ON public.user_favourites TO authenticated;
GRANT ALL ON public.user_favourites TO service_role;
ALTER TABLE public.user_favourites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own favourites read" ON public.user_favourites FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own favourites add" ON public.user_favourites FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own favourites remove" ON public.user_favourites FOR DELETE TO authenticated USING (auth.uid() = user_id);