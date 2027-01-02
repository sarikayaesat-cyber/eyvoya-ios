GRANT INSERT ON public.reviews TO anon;
CREATE POLICY "Guests add reviews" ON public.reviews FOR INSERT TO anon, authenticated
WITH CHECK (user_id IS NULL AND rating BETWEEN 1 AND 5 AND char_length(body) BETWEEN 1 AND 2000 AND char_length(author_name) BETWEEN 1 AND 60);