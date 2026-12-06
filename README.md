# AZI Flowers

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` with `Copy-Item .env.example .env` on Windows, then edit it with `notepad .env`. Set `DATABASE_URL` to the PostgreSQL connection URI from the Supabase dashboard; it is a server-only secret.
3. In Supabase **SQL Editor**, run `backend/schema.sql` once to create the application tables.
4. Create a Telegram bot by messaging `@BotFather` and using `/newbot`. Copy its token into `TELEGRAM_BOT_TOKEN`. Open the new bot in Telegram and send `/start`. If a bot token has been shared publicly, revoke it with BotFather and configure a newly generated token instead.
5. To get the destination chat ID, run this from the project directory after sending `/start`:

   ```sh
   node --input-type=module -e "import 'dotenv/config'; const r=await fetch('https://api.telegram.org/bot'+process.env.TELEGRAM_BOT_TOKEN+'/getUpdates'); const d=await r.json(); console.log(JSON.stringify(d.result?.map(x=>x.message?.chat).filter(Boolean),null,2))"
   ```

   Copy the `id` value into `TELEGRAM_CHAT_ID`. For a group, add the bot, send a command mentioning it, and use that group's chat ID (often a negative number). If Telegram returns no updates, send another message and run the command again.
6. Set `BOOKING_TIMEZONE` to the shop's IANA timezone for validating bouquet pickup times; the example uses `Asia/Bishkek`. To enable the admin panel too, set `ADMIN_EMAIL` to the admin's login email, `ADMIN_PASSWORD` to a unique password of at least 8 characters and `SESSION_SECRET` to a random secret of at least 32 characters. Longer passwords are strongly recommended. Generate a session secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
7. Never put `DATABASE_URL` or the Telegram bot token in client-side code or commit `.env`. Run `npm run dev`. Vite prints the address to open (usually `http://127.0.0.1:5173`, or `5174` if 5173 is occupied); the public journal is `/journal`, and admin login is `/login` (old `/posts`, `/login.html` and `/admin.html` URLs redirect). The home-page bouquet reservation form submits to `POST /api/reservations`.
8. Customers must create an account at `/account` (name, phone, email, password) before they can place an order; their orders appear on that page. "Forgot password" on both `/account` and `/login` emails a 6-digit code, which needs `SMTP_USER` / `SMTP_PASS` (for Gmail, a Google App password).

## Production deployment (Netlify + Render)

- Netlify should build from the repository root using `netlify.toml`; its `/api/*` and `/uploads/*` rewrites proxy to `https://azi-flowers.onrender.com`. Leave `VITE_API_URL` unset in Netlify so browser requests and login cookies stay same-origin.
- Keep the Render service's **Root Directory** at the repository root. Use `npm ci` as its build command and `npm start` as its start command. Set `NODE_ENV=production`, `TRUST_PROXY=1`, `CORS_ORIGIN=https://azi-flowers.netlify.app`, and the private `DATABASE_URL` in Render's Environment settings. Also configure the admin, email and Telegram variables there if those features are needed.
- Never put `DATABASE_URL` in Netlify environment variables, frontend code, or a committed file.
- Use HTTPS for both services. If using a custom Netlify domain, add its exact origin to Render's `CORS_ORIGIN`.

## Data storage (Supabase)

The Render API stores products, product images, orders, reservations, reviews, posts, newsletter subscribers, customer accounts and admin settings in Supabase PostgreSQL. The schema is in `backend/schema.sql`; row-level security is enabled, and the API connects using the private PostgreSQL connection URI.

### Move existing SQLite data

1. Back up the current SQLite database and its `data/product-images/` directory. For production data, use the actual database file from the existing Render service/persistent disk; a local database may not contain the latest customer orders.
2. Set `DATABASE_FILE` to that SQLite file and place its image directory at `data/product-images/`. Do not commit or send the database backup elsewhere; it contains customer data and password hashes.
3. After running `backend/schema.sql` and configuring `DATABASE_URL` in the local `.env`, run `npm run migrate:supabase -- --products-only --apply` to move only bouquets and their photos, or omit `--products-only` to move all local SQLite data. The command upserts existing rows and copies product photos into the `product_images` table. Review the counts and confirm the data in Supabase before switching production traffic.
4. The migration is explicit and is not run at server startup. Re-running it updates matching IDs, so take a Supabase backup first.

Run `npm test` for the server unit tests (validation rules and the legacy SQLite import helper).

## Posts

The public journal only shows published posts. The admin panel at `/admin/posts` can create, edit, publish, unpublish, and delete posts.

## Product catalog

The admin panel at `/admin/products` can add, edit and delete bouquets, toggle availability, and set the card label and the catalogue filter tags (flowers, occasion, colour, size). When editing, a new photo is optional. Photos are resized in the browser, validated by the server, and stored in the Supabase `product_images` table; replacing a photo removes the old row. Product `detail` is the short card subtitle and `description` is the full text (up to 2,000 characters). Add translations for customer-facing product names and texts to `frontend/src/i18n.js`.

The storefront filters bouquets in the browser. A bouquet must match the price range and every selected filter, so a bouquet without filter tags only appears when no filters are selected — the admin list warns about such bouquets.

## Customer orders

Customers submit their cart with a name, phone number, delivery address, delivery date and time slot (09–12, 12–15, 15–18, 18–21, 21–00; a slot must end at least an hour from now), and must tick the personal-data consent box. Phone numbers are normalised: Kyrgyz numbers in any common spelling (`0555…`, `555…`, `996…`) are stored as `+996 555 123 456`; foreign numbers must start with `+`. The server re-checks availability and calculates prices and delivery itself.

Orders move through the statuses **New → Confirmed → Assembling → Out for delivery → Delivered**, or **Cancelled**. Reservations use **Pending → Confirmed → Picked up / Cancelled**. Staff can change a status in the admin panel or with the buttons under the order's Telegram message; both stay in sync, and the Telegram message is re-rendered with the new status. Button presses are received with long polling (`getUpdates`), so no public webhook URL is needed — but only one running server may use a given bot token at a time. This flow does not charge an online payment.

All storefront amounts are in Kyrgyz som (KGS), including bouquet prices, delivery, and the free-delivery threshold. Current sample prices were converted from the previous RUB values using the NBKR rate of 1 RUB = 1.057 KGS and rounded to the nearest 100 KGS; review these sample prices before taking real orders.

## Languages

The storefront supports Kyrgyz (`ky`), Russian (`ru`), and English (`en`). The `KG` / `RU` / `EN` controls switch languages client-side, save the choice in `localStorage`, and update the document language and title without reloading. UI strings and sample product translations are kept in `frontend/src/i18n.js`; add a key to each language when adding customer-facing copy. Filter metadata remains language-independent so filtering continues to work after switching languages.

For a WordPress site, use a multilingual plugin such as Polylang, WPML, or TranslatePress, and translate product fields as well as the theme UI. Tilda's multilingual site feature uses separate language versions of pages; add a visible language switcher linking matching pages and keep product/catalog translations in each version.

## Bouquet reservations

The home-page form lets a customer choose an available bouquet, quantity (1–20), pickup date/time, and provide their name and phone number. `POST /api/reservations` validates the request against the live product catalog and shop timezone, then stores accepted reservations in the database. Authenticated staff can review them and change their status in the admin panel at `/admin/reservations`. New reservations are also sent to Telegram when `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are configured. If Telegram is unavailable, the reservation is still saved and the response tells the customer that the shop was not notified.

Customer reviews are saved with a pending status and must be approved in `/admin` before appearing on the storefront. Each new review also sends a Telegram notification to `TELEGRAM_CHAT_ID` using the same server-only `TELEGRAM_BOT_TOKEN` configuration as booking notifications. If Telegram is unavailable, the review remains saved for moderation and the submitter is told that the team notification failed. Never expose the bot token in client-side code or commit it to the repository.

## Frontend structure

The whole site — storefront, journal, admin login and admin panel — is one React app in `frontend/`, routed with `react-router-dom`. Netlify serves the frontend and proxies API requests to the Render Express server; uploaded product photos are read from Supabase PostgreSQL. Run both locally with `npm run dev`, or only the frontend with `npm run dev:frontend`.

- Routes (`frontend/src/App.jsx`): `/`, `/catalog` (filters are in the URL, e.g. `/catalog?flower=Розалар`), `/catalog/:productId`, `/favorites`, `/booking?product=<id>`, `/reviews`, `/about`, `/journal`, `/login`, `/admin`, plus a 404 page. Admin screens load as a separate chunk.
- State lives in `frontend/src/context/` (`PreferencesContext` for language/theme, `ShopContext` for catalog/cart/favourites, `ToastContext`).
- Components are grouped by area in `frontend/src/components/` (`layout`, `catalog`, `cart`, `reviews`, `booking`, `home`, `admin`, `motion`, `ui`); pages are in `frontend/src/pages/`.
- Motion: `frontend/src/hooks/useMotion.js` drives scroll reveals (`data-reveal`), the sticky header, scroll progress, hero parallax and card tilt (`data-tilt`); animation styles are in `frontend/src/styles/enhancements.css`. Everything respects `prefers-reduced-motion`.
- New UI strings go in `frontend/src/i18n-extra.js` (or `frontend/src/i18n.js`) for all three languages.

## SEO, privacy, newsletter

- `/robots.txt` and `/sitemap.xml` (all pages and bouquets) are generated by the server; set `SITE_URL` so they use your real domain. Each page sets its title, description, canonical link and Open Graph tags; product pages also include schema.org `Product` data (price, stock, rating). The favicon and social preview image are in `frontend/public/`.
- `/privacy` is a template privacy policy (`frontend/src/pages/PrivacyPage.jsx`) — have it checked against Kyrgyz personal-data law before launch. Checkout, booking, reviews and the newsletter all require consent.
- Newsletter sign-ups are stored in the database and listed under `/admin/subscribers` (with "copy all addresses"). Sending emails is not built in — use your mail service.
- A floating WhatsApp button appears once `WHATSAPP_NUMBER` is set in `frontend/src/constants.js`; the shop phone, email, Telegram and Instagram links live there too.
