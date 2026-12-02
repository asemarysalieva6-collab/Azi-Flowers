# AZI Flowers

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` with `Copy-Item .env.example .env` on Windows, then edit it with `notepad .env`.
3. Create a Telegram bot by messaging `@BotFather` and using `/newbot`. Copy its token into `TELEGRAM_BOT_TOKEN`. Open the new bot in Telegram and send `/start`. If a bot token has been shared publicly, revoke it with BotFather and configure a newly generated token instead.
4. To get the destination chat ID, run this from the project directory after sending `/start`:

   ```sh
   node --input-type=module -e "import 'dotenv/config'; const r=await fetch('https://api.telegram.org/bot'+process.env.TELEGRAM_BOT_TOKEN+'/getUpdates'); const d=await r.json(); console.log(JSON.stringify(d.result?.map(x=>x.message?.chat).filter(Boolean),null,2))"
   ```

   Copy the `id` value into `TELEGRAM_CHAT_ID`. For a group, add the bot, send a command mentioning it, and use that group's chat ID (often a negative number). If Telegram returns no updates, send another message and run the command again.
5. Set `BOOKING_TIMEZONE` to the shop's IANA timezone for validating bouquet pickup times; the example uses `Asia/Bishkek`. To enable the admin panel too, set `ADMIN_EMAIL` to the admin's login email, `ADMIN_PASSWORD` to a unique password of at least 8 characters and `SESSION_SECRET` to a random secret of at least 32 characters. Longer passwords are strongly recommended. Generate a session secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
6. Never put the bot token in client-side code or commit `.env`. Run `npm run dev`. Vite prints the address to open (usually `http://127.0.0.1:5173`, or `5174` if 5173 is occupied); the public journal is `/journal`, and admin login is `/login` (old `/posts`, `/login.html` and `/admin.html` URLs redirect). The home-page bouquet reservation form submits to `POST /api/reservations`.
7. Customers must create an account at `/account` (name, phone, email, password) before they can place an order; their orders appear on that page. "Forgot password" on both `/account` and `/login` emails a 6-digit code, which needs `SMTP_USER` / `SMTP_PASS` (for Gmail, a Google App password).

For production, run `npm run build`, set the environment variables in the Node.js hosting provider's secret/environment settings, and run `npm start`. Set `PORT` if required by the host. Point the domain to the Node.js app so both the website and `/api/reservations` use the same origin. A static-only host cannot deliver Telegram messages securely; deploy the Express server as well. Use HTTPS in production. If the app is behind an HTTPS reverse proxy, set `NODE_ENV=production` and `TRUST_PROXY=1`.

## Data storage (SQLite)

All shop data — products, orders, reservations, reviews, posts and newsletter subscribers — lives in one SQLite file, `data/azi.db` (override with `DATABASE_FILE`). It uses Node's built-in `node:sqlite`, so Node **22.13 or newer** is required and there is nothing extra to install. The schema and queries are in `server/db.js`.

On first start, every empty table is filled from the old `data/*.json` files, so upgrading keeps existing data; the JSON files are no longer written afterwards (a copy was kept in `data/backup-json/`). Back up `data/azi.db` (and `data/product-images/`) regularly — copying the file while the server is stopped is enough. Both are git-ignored because they contain customer data.

Run `npm test` for the server unit tests (validation rules and the database layer).

## Posts

The public journal only shows published posts. The admin panel at `/admin/posts` can create, edit, publish, unpublish, and delete posts.

## Product catalog

The admin panel at `/admin/products` can add, edit and delete bouquets, toggle availability, and set the card label and the catalogue filter tags (flowers, occasion, colour, size). When editing, a new photo is optional. Photos are resized in the browser, validated by the server, and stored under `data/product-images`; replacing a photo deletes the old file. Product `detail` is the short card subtitle and `description` is the full text (up to 2,000 characters). Add translations for customer-facing product names and texts to `src/i18n.js`.

The storefront filters bouquets in the browser. A bouquet must match the price range and every selected filter, so a bouquet without filter tags only appears when no filters are selected — the admin list warns about such bouquets.

## Customer orders

Customers submit their cart with a name, phone number, delivery address, delivery date and time slot (09–12, 12–15, 15–18, 18–21, 21–00; a slot must end at least an hour from now), and must tick the personal-data consent box. Phone numbers are normalised: Kyrgyz numbers in any common spelling (`0555…`, `555…`, `996…`) are stored as `+996 555 123 456`; foreign numbers must start with `+`. The server re-checks availability and calculates prices and delivery itself.

Orders move through the statuses **New → Confirmed → Assembling → Out for delivery → Delivered**, or **Cancelled**. Reservations use **Pending → Confirmed → Picked up / Cancelled**. Staff can change a status in the admin panel or with the buttons under the order's Telegram message; both stay in sync, and the Telegram message is re-rendered with the new status. Button presses are received with long polling (`getUpdates`), so no public webhook URL is needed — but only one running server may use a given bot token at a time. This flow does not charge an online payment.

All storefront amounts are in Kyrgyz som (KGS), including bouquet prices, delivery, and the free-delivery threshold. Current sample prices were converted from the previous RUB values using the NBKR rate of 1 RUB = 1.057 KGS and rounded to the nearest 100 KGS; review these sample prices before taking real orders.

## Languages

The storefront supports Kyrgyz (`ky`), Russian (`ru`), and English (`en`). The `KG` / `RU` / `EN` controls switch languages client-side, save the choice in `localStorage`, and update the document language and title without reloading. UI strings and sample product translations are kept in `src/i18n.js`; add a key to each language when adding customer-facing copy. Filter metadata remains language-independent so filtering continues to work after switching languages.

For a WordPress site, use a multilingual plugin such as Polylang, WPML, or TranslatePress, and translate product fields as well as the theme UI. Tilda's multilingual site feature uses separate language versions of pages; add a visible language switcher linking matching pages and keep product/catalog translations in each version.

## Bouquet reservations

The home-page form lets a customer choose an available bouquet, quantity (1–20), pickup date/time, and provide their name and phone number. `POST /api/reservations` validates the request against the live product catalog and shop timezone, then stores accepted reservations in the database. Authenticated staff can review them and change their status in the admin panel at `/admin/reservations`. New reservations are also sent to Telegram when `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are configured. If Telegram is unavailable, the reservation is still saved and the response tells the customer that the shop was not notified.

Customer reviews are saved with a pending status and must be approved in `/admin` before appearing on the storefront. Each new review also sends a Telegram notification to `TELEGRAM_CHAT_ID` using the same server-only `TELEGRAM_BOT_TOKEN` configuration as booking notifications. If Telegram is unavailable, the review remains saved for moderation and the submitter is told that the team notification failed. Never expose the bot token in client-side code or commit it to the repository.

## Frontend structure

The whole site — storefront, journal, admin login and admin panel — is one React app routed with `react-router-dom`. Express serves only the API, uploaded images and the built `dist/`, and returns `index.html` for every other HTML request so client-side routes work on refresh.

- Routes (`src/App.jsx`): `/`, `/catalog` (filters are in the URL, e.g. `/catalog?flower=Розалар`), `/catalog/:productId`, `/favorites`, `/booking?product=<id>`, `/reviews`, `/about`, `/journal`, `/login`, `/admin`, plus a 404 page. Admin screens load as a separate chunk.
- State lives in `src/context/` (`PreferencesContext` for language/theme, `ShopContext` for catalog/cart/favourites, `ToastContext`).
- Components are grouped by area in `src/components/` (`layout`, `catalog`, `cart`, `reviews`, `booking`, `home`, `admin`, `motion`, `ui`); pages are in `src/pages/`.
- Motion: `src/hooks/useMotion.js` drives scroll reveals (`data-reveal`), the sticky header, scroll progress, hero parallax and card tilt (`data-tilt`); animation styles are in `src/styles/enhancements.css`. Everything respects `prefers-reduced-motion`.
- New UI strings go in `src/i18n-extra.js` (or `src/i18n.js`) for all three languages.

## SEO, privacy, newsletter

- `/robots.txt` and `/sitemap.xml` (all pages and bouquets) are generated by the server; set `SITE_URL` so they use your real domain. Each page sets its title, description, canonical link and Open Graph tags; product pages also include schema.org `Product` data (price, stock, rating). The favicon and social preview image are in `public/`.
- `/privacy` is a template privacy policy (`src/pages/PrivacyPage.jsx`) — have it checked against Kyrgyz personal-data law before launch. Checkout, booking, reviews and the newsletter all require consent.
- Newsletter sign-ups are stored in the database and listed under `/admin/subscribers` (with "copy all addresses"). Sending emails is not built in — use your mail service.
- A floating WhatsApp button appears once `WHATSAPP_NUMBER` is set in `src/constants.js`; the shop phone, email, Telegram and Instagram links live there too.
