CREATE TABLE public.live_guest_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_hash text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX live_guest_sessions_hash_idx ON public.live_guest_sessions (ip_hash, started_at);
GRANT ALL ON public.live_guest_sessions TO service_role;
ALTER TABLE public.live_guest_sessions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.claim_guest_live_session(p_hash text, p_max integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE used integer;
BEGIN
  IF p_hash IS NULL OR length(p_hash) <> 64 OR p_max < 1 THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtext(p_hash));
  DELETE FROM public.live_guest_sessions WHERE started_at < now() - interval '2 days';
  SELECT count(*) INTO used FROM public.live_guest_sessions
    WHERE ip_hash = p_hash AND started_at > now() - interval '24 hours';
  IF used >= p_max THEN RETURN false; END IF;
  INSERT INTO public.live_guest_sessions (ip_hash) VALUES (p_hash);
  RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.claim_guest_live_session(text, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_guest_live_session(text, integer) TO service_role;