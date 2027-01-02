# EYVOYA – Complete Development Update

Everything that works today stays: the design, the six Perth restaurants, Add Your Restaurant, Admin Login, directions, sound cues, the voice welcome and voice reviews.

## Things to know first
- **Natural voice assistant:** this uses OpenAI's live voice model (GPT Live) through Lovable AI, which is built in. You don't need an OpenAI account or key, and no key is ever sent to the browser. Usage is charged to your Lovable AI credits. Each minute of conversation costs more than the current read-aloud voice.
- **Only real data:** the assistant can only look things up in the EYVOYA restaurant list and approved reviews. When something isn't there, such as a quiet or lively atmosphere, it says so. Your list only covers Perth, so a request for "Little Italy" gets an honest answer that no matching place is listed yet.
- **General questions:** the assistant answers briefly, then steers back to food and places.
- **Review status without an account:** guests get a short review code after they submit, such as EW-4K7Q. They can say or type the code to hear their status. Without an email address there's no way to notify guests automatically. Signed-in users see the status of their own reviews.
- **Admin:** esat_sarikaya@hotmail.com becomes the only admin. You then create the account once at Admin Login with a password you choose.
- **Real-device testing:** I can test in a browser here. Real TalkBack and VoiceOver testing, and real microphone conversations, need you on your phone.

## What gets built
1. **Talk to EYVOYA (home screen):** one large microphone button starts a live two-way conversation. You can interrupt it at any time. It remembers what was said earlier and asks follow-up questions. Behind the scenes it can search restaurants, get one restaurant's details, read approved reviews, recommend places with reasons, and prepare a review. It reads the review back and saves it only after you say yes. There are a clear End Conversation button and spoken announcements for start and stop.
2. **Welcome:** the current welcome message, Replay, Skip, On/Off, Repeat Instructions and the button for when the browser blocks sound all stay. The instructions are updated to describe the conversation.
3. **Pause and Stop:** read-aloud audio gets Pause/Resume as well as Stop.
4. **Reviews go through approval:** new reviews start as pending and stay hidden until approved. Existing reviews stay public. After you submit, EYVOYA says: "Thank you. Your review has been submitted and is awaiting approval." You get a review code and a "Check review status" box. Before you submit, you can play back your own recording. The Record button stays green and red, and the Listen button stays blue.
5. **Automatic flagging:** every new review is checked for profanity, offensive language, hate speech, threats, spam and personal details such as phone numbers and emails. Flags only alert you; nothing is rejected automatically, so honest criticism still goes through.
6. **Admin dashboard sections:** Overview (counts), Restaurants, Pending Reviews, Approved, Rejected, Flagged, Restaurant Applications and Users (accounts and roles). For each review you can listen, read, approve or reject. Admin rights are checked by the database itself, not just by hiding buttons.
7. **Footer:** a small "Developed by Esat Sarikaya" line at the bottom of every page.

## Technical details
- Live voice: relay files from the live-voice reference (server relay, `useLiveVoice` hook, Vite adapter). Models are `openai/gpt-live-1` for speech and the default model for the delegated work. Delegated tools query the database server-side with the publishable client (public reads) and an `insert_review` path for pending reviews.
- Migration: add `status` (pending/approved/rejected, default pending; existing rows backfilled to approved), `flags text[]`, `flag_reasons` and `status_code` to reviews. Public SELECT only where status is approved. A security-definer RPC `review_status(code)` lets anyone look up a review's status by its code. Admin policies use `has_role`. Flagging runs in a database trigger using keyword and pattern rules. The admin email is inserted into the allowlist.
- `restaurantsQuery` stays the single source for reviews. Tests: flagging rules, approval-gated visibility.
