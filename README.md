# P-Book

Paid digital book reading platform with:

- `frontend/`: Angular 21 + UI5 Web Components
- `backend/`: Laravel 12 + Sanctum API
- Protected PDF preview and reader flow
- Manual payment approval, notes, bookmarks, user dashboard, and admin panel

## Seeded Accounts

- Admin: `admin@pbook.test` / `password123`
- User: `reader@pbook.test` / `password123`

## Backend Setup

1. Copy env and set MySQL credentials:
   `cd backend && cp .env.example .env`
2. Install dependencies:
   `composer install`
3. Generate app key:
   `php artisan key:generate`
4. Run migrations and seed demo data:
   `php artisan migrate --seed`
5. Link public storage:
   `php artisan storage:link`
6. Start the API:
   `php artisan serve`

The API default URL is `http://127.0.0.1:8000`.

## Frontend Setup

1. Install dependencies:
   `cd frontend && npm install`
2. If your API URL differs, update:
   `src/environments/environment.ts`
3. Start the Angular dev server:
   `npm start`

The frontend default URL is `http://localhost:4200`.

## Demo Flow

1. Visit the public catalog and open any book.
2. Log in as the seeded user.
3. For paid books, submit a transaction ID from the payment page.
4. Log in as the admin, approve the payment, then return to the user dashboard.
5. Open the reader, add notes, and save bookmarks.

## Notes

- PDFs are stored on Laravel private storage and streamed through the API.
- Preview PDFs are generated separately from the full book PDF.
- Full reader downloads are hidden in the Angular PDF viewer, but browser-delivered content can never be made absolutely unretrievable.
