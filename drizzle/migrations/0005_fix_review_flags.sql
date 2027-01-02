CREATE OR REPLACE FUNCTION public.review_flags(_body text, _name text)
RETURNS text[] LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE t text := lower(coalesce(_body,'') || ' ' || coalesce(_name,'')); f text[] := '{}';
BEGIN
  IF t ~ '\m(fuck\w*|shit\w*|bitch\w*|cunt\w*|bastard|dickhead|asshole|arsehole|wanker|bullshit)\M' THEN f := array_append(f, 'profanity'); END IF;
  IF t ~ '\m(idiot|moron|stupid|retard\w*|scum|loser)\M' THEN f := array_append(f, 'offensive'); END IF;
  IF t ~ '\m(nigger\w*|faggot\w*|kike|chink|spic|tranny|subhuman)\M' OR t ~ 'go back to your country' THEN f := array_append(f, 'hate_speech'); END IF;
  IF t ~ '\m(kill|murder|shoot|stab|bomb)\M' OR t ~ '(burn (it|you|the place) down|hurt you|beat you|i will find you)' THEN f := array_append(f, 'threat'); END IF;
  IF t ~ '(https?://|www\.|\.com\M|\m(buy now|free money|click here|promo code|crypto|casino|discount code)\M)' OR t ~ '(.)\1{7,}' THEN f := array_append(f, 'spam'); END IF;
  IF t ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' OR t ~ '(\+?61|0)[\s-]?[2-9]([\s-]?\d){8}' OR t ~ '\d{3}[\s-]?\d{3}[\s-]?\d{3,4}' THEN f := array_append(f, 'personal_info'); END IF;
  RETURN f;
END $$;