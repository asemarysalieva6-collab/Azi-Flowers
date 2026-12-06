# Supabase database schema

The production API is the repository-root `server.js` application, deployed from the repository root to Render. It uses Supabase for products, orders, reservations, reviews, posts, subscribers, customers, and settings.

Run `schema.sql` in the Supabase SQL Editor to create the application tables.

Set the private Supabase PostgreSQL connection URI as `DATABASE_URL` in the repository-root `.env` for local work, or in Render's Environment settings for production. Never add it to React, Netlify, or another public client.

The `src/` folder is an earlier products-only prototype and is not the production API. Do not deploy it separately; it does not implement checkout, customer accounts, or admin authorization.

For Netlify/Render setup and safe migration from SQLite, follow the root [README](../README.md).
