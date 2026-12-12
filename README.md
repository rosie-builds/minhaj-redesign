# مِنهاج · Minhaj

An Arabic-first course platform: video and PDF lessons, per-lesson progress, a real admin dashboard, and checkout wired for **Vodafone Cash** and **Fawry**.

**Live demo:** https://rosie-builds.github.io/minhaj/

> Demo build: the catalogue, students and payments are seeded demo data kept in your browser, and payment is simulated end to end. No merchant keys are used anywhere in this repository.

---

## What is in it

**Student side** (Arabic RTL by default, English switch in the header)

- Catalogue with a hero, subject pills with live counts, level filters, search, and photo-led course cards (rating, lessons, duration, price, one clear action) plus a skeleton state on first paint.
- Course page: curriculum, lesson types, free previews, instructor, what the course includes.
- Video player and PDF viewer inside the lesson screen, with a lesson list that tracks what you finished.
- Per-lesson progress. A lesson counts as done when you mark it, or when the video reaches the end. Course progress = completed ÷ total, shown on the course, in My courses, and to the admin.
- My courses with a "continue where you stopped" button per course.
- Checkout with Fawry (8-digit reference code) and Vodafone Cash (wallet transfer + transaction id), demo mode completing the purchase and opening the course.

**Design**

- Light, rounded, one-accent system (indigo `#4a2bf5`) on cool paper, with soft shadows and tabular numbers.
- Real course photography (Pexels, free licence) stored in `public/media/covers/` with credits in `public/media/CREDITS.md`. Course covers are editable from the admin editor (cover path, rating, rating count).
- Arabic-first and RTL-correct with logical CSS properties; English switch flips the whole layout to LTR.
- Card hover/focus states, sticky mobile buy bar on the course page, and a mobile menu.

**Admin dashboard**

- Sign in (demo credentials below), separate dark shell from the student site.
- Overview: students, enrolments, collected revenue, pending payments, average completion, 14-day revenue chart, best-selling courses, latest enrolments.
- Courses: create, edit, publish/unpublish, delete. Each course has Arabic and English title, summary and description, subject, level, price, cover colour and glyph.
- Lessons: add, edit, reorder, delete. A lesson is a video or a PDF, by URL **or** by uploading a file from the machine.
- Students: every student with their courses, per-course progress, and a detail panel.
- Revenue: every transaction with method, reference, status, filters and a method split.

## Screenshots

| Catalogue (Arabic) | Catalogue (English) |
| --- | --- |
| ![Catalogue in Arabic](screenshots/01-home-ar.png) | ![Catalogue in English](screenshots/02-home-en.png) |

| Course page | Lesson player |
| --- | --- |
| ![Course page](screenshots/03-course.png) | ![Lesson player](screenshots/06-learn.png) |

| Checkout · Fawry reference | My courses |
| --- | --- |
| ![Checkout](screenshots/07-checkout.png) | ![My courses](screenshots/05-my-courses.png) |

| Admin overview | Revenue |
| --- | --- |
| ![Admin overview](screenshots/09-admin-overview.png) | ![Revenue](screenshots/14-admin-revenue.png) |

| Courses list | Course editor |
| --- | --- |
| ![Courses](screenshots/10-admin-courses.png) | ![Course editor](screenshots/11-admin-course-editor.png) |

| Students | Student detail |
| --- | --- |
| ![Students](screenshots/12-admin-students.png) | ![Student detail](screenshots/13-admin-student-detail.png) |

| Admin sign in | Mobile |
| --- | --- |
| ![Admin sign in](screenshots/08-admin-login.png) | ![Mobile](screenshots/15-mobile.png) |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
```

Admin demo sign in: `admin@minhaj.app` / `minhaj2026` (also printed on the sign-in screen).
Student sign in: any email, or pick one of the seeded students.

There is nothing to configure to see the whole product: the demo data seeds itself on first load, and the reset button in the side rail restores it.

## Payments

`src/lib/payments.ts` is the only file that knows about money.

- `VITE_PAYMENTS_MODE=demo` (default) simulates the provider: it issues a Fawry-style 8-digit reference with a 48-hour expiry, or a Vodafone Cash transfer with a transaction id, records the payment as `pending`, and lets the demo confirm it. Nothing leaves the browser.
- `VITE_PAYMENTS_MODE=live` refuses to run until real credentials are set, and says which one is missing. Nothing in this repo invents a merchant id, wallet number or API key.

To go live you need, from each provider:

| Provider | What you need | Where it goes |
| --- | --- | --- |
| Vodafone Cash | merchant wallet number, merchant id, API key, callback secret | `VITE_VODAFONE_WALLET`, `VITE_VODAFONE_MERCHANT_ID`, server env |
| Fawry | merchant code, FawryPay security key, a registered callback URL | `VITE_FAWRY_MERCHANT_CODE`, server env |

The last step is server-side: the provider calls your webhook, and the webhook calls `confirm_payment(payment_id)` in the database (see below). The browser never marks a payment as paid in live mode.

## Database (Supabase)

`supabase/schema.sql` and `supabase/seed.sql` are ready to run in the Supabase SQL editor.

- Tables: `profiles` (one row per auth user, with a `role` of `student` or `admin`), `categories`, `courses`, `lessons`, `payments`, `enrollments`, `lesson_progress`.
- Row level security on every table: published courses and free-preview lessons are public; a student reads and writes only their own progress and payments; the admin sees everything through `public.is_admin()`.
- `confirm_payment(payment_id)` marks a payment paid and creates the enrolment in one transaction, for the payment webhook to call.
- `course_progress` view returns completed ÷ total per student per course, which is what the admin dashboard reads.
- `lesson-media` storage bucket for uploaded videos and PDFs.

```sql
-- after signing up once:
update public.profiles set role = 'admin' where email = 'you@example.com';
```

This build ships with a local engine (`src/lib/store.tsx` + `src/lib/seed.ts`) so the demo runs with no accounts connected. The table and field names match the app's types one to one, so pointing the store at Supabase is a swap of the data layer, not a rewrite.

## How it is built

- React 19 + TypeScript + Vite, hash routing so GitHub Pages needs no server.
- No UI kit: one stylesheet (`src/styles/app.css`) with the design tokens, so the look is the platform's own, not a template's.
- Uploaded lesson media goes to IndexedDB in the demo (`src/lib/media.ts`), which is the same slot a Supabase Storage URL fills later.
- Screenshots are generated from the running build by `scripts/shots.mjs`.

```
src/
  components/     shell, course card, icons, toast
  lib/            types, seed data, store, i18n, payments, media, formatting
  pages/student/  home, course, checkout, learn, my courses, sign in
  pages/admin/    login, overview, courses, course editor, students, revenue
supabase/         schema.sql, seed.sql
scripts/          screenshots
```

## Known limits of this build

- Payments are simulated; the live path needs the provider accounts and a server webhook.
- The demo keeps data in the browser, so two browsers do not share state.
- Video and PDF uploads are stored in the browser (IndexedDB) in the demo; production uses the Supabase Storage bucket created in the schema.
- No email sending, no certificates yet: the "certificate after the last lesson" line on the course page describes the intended flow, and the last-lesson completion is what would trigger it.
