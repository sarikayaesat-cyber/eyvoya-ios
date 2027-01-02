# EYVOYA — Perth listings, "Add Your Restaurant", and admin approval

Everything you have now stays: the navy and white design, voice search, read-aloud, reviews, sign-in and the admin dashboard. No new project, no Google Maps, no paid services.

## Is a database needed?
Yes, and you already have one. The app already stores restaurants and reviews in its built-in database (Lovable Cloud, included, no extra service). We only extend it:
- Restaurants get three new details: **food categories**, **drinks** and **desserts**.
- A new, private **submissions** list holds restaurants sent in by owners. Only admins can see it, so owners' contact emails are never shown publicly.

Without a database, owner submissions could not be saved or waiting for approval, so it is required for points 4 and 5.

## What you will see

1. **Home page (Perth focus)**
   - Heading and text mention Perth, Western Australia.
   - Each restaurant card shows name, address, cuisine, food categories, drinks and desserts in large, clear text.
   - A large, clearly visible **"Add Your Restaurant"** button near the top, and in the top menu.

2. **Sample restaurants**
   - Update the existing sample restaurants to Perth addresses (e.g. Northbridge, Fremantle, Subiaco, Leederville) and fill in food categories, drinks and desserts. About 6 restaurants.

3. **Add Your Restaurant page**
   - Simple form: restaurant name, address, contact email, cuisine type, food categories (optional: drinks, desserts).
   - Large fields with visible labels, clear error messages read out by screen readers, and a confirmation: "Thank you. Your restaurant will appear after our team approves it."
   - No sign-in needed, so owners can submit easily. Length limits and email checks stop junk entries.

4. **Admin approval**
   - New **"Submissions"** tab in the admin dashboard listing pending restaurants.
   - **Approve** copies it into the public list; **Reject** marks it as rejected. Pending ones never appear publicly.
   - Admin restaurant editor also gets the new food categories, drinks and desserts fields.

5. **Voice and reviews**
   - Keep current voice search and read-aloud.
   - Restaurant page: one big **"Listen to all reviews"** button plus a **"Listen"** button on each review.
   - Read-aloud includes food categories, drinks and desserts.

## Technical details
- Migration: add `food_categories`, `drinks`, `desserts` (text, default '') to `restaurants`. New table `restaurant_submissions` (name, address, contact_email, cuisine, food_categories, drinks, desserts, status pending/approved/rejected, created_at). Grants: anon+authenticated INSERT only (policy forces status = 'pending'); SELECT/UPDATE/DELETE admin-only via `has_role`. Length checks via constraints.
- Approve = admin inserts into `restaurants` and sets submission status to approved (both under existing admin RLS).
- Sample data updated through data queries, not migration.
- New route `src/routes/add-restaurant.tsx` with zod validation; header link in `__root.tsx`.
- Update `restaurantSpeech`, matching search terms, admin form, and restaurant detail page.
- Add a small test for the submission validation rules.
