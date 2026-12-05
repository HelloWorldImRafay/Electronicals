# Electronicals

[Live storefront](https://electronicals.vercel.app)

Browse 45 devices from Apple, Samsung, and Xiaomi. Pick up to three and compare the details that matter to you, from camera lenses and display size to battery life and price.

![Electronicals homepage showing the Galaxy S24 and featured phone carousel](docs/screenshots/home.webp)

## Storefront and checkout

| Browse the catalogue | Compare your picks |
| --- | --- |
| [![Phone catalogue with category filters, prices, and product photos](docs/screenshots/catalogue.webp)](docs/screenshots/catalogue.webp) | [![iPhone 16, Galaxy S24, and Xiaomi 14 specifications side by side](docs/screenshots/compare.webp)](docs/screenshots/compare.webp) |
| Filter by company or category, search by model, and sort by price. | Turn on **Show differences only** to skip specifications your picks share. |

Open a device to inspect manufacturer photos, zoom into details, and explore available finishes and configurations. If you already have a budget, **Device finder** narrows the catalogue by category and maximum price in Pakistani rupees. Prices are illustrative. The header includes a persistent light/dark mode toggle.

Add a device with your selected finish and configuration to the **Shopping bag**, even while signed out. The bag shows product photos, quantities, item totals and the order summary. Checkout asks guests to sign in or register, then brings them back to checkout with their bag intact. Orders use cash on delivery.

The **Admin dashboard** shows active products, open orders, customers, total order value, a seven-day chart in Pakistan time, and product categories alongside inventory management. The **Staff fulfilment** screen separates orders into To ship, In transit, and Closed. Admins can also open fulfilment.

## Run locally

Use Node.js 22 and a MongoDB replica set (Atlas or local). Copy `.env.example` to `.env`. Set the database URL, canonical auth URL, random auth secret and three distinct seed passwords of at least 14 characters. Configure Turnstile for registration and password login. On localhost, use Cloudflare's public testing keys: `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` and `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA`. Without them, register and login show "Complete the security check." Use real hostname-bound keys on Vercel.

```sh
npm install
npx prisma db push
npm run db:indexes
npx prisma db seed
npm run dev
```

MongoDB uses Prisma schema sync and the versioned index migrations in `prisma/migrations`. Prisma's `migrate dev` command supports relational databases. The guest bag migration adds a unique key for each bag and configuration, plus automatic expiry of abandoned items after 30 days. Seeding creates 45 devices and the accounts below. The password for each account is the value set in `.env` before the first seed. To use the test logins below, put these same passwords in your `.env` before running `npx prisma db seed`.

| Role | Test login | Password | Set in `.env` as | Access |
| --- | --- | --- | --- | --- |
| User | user@electronicals.test | `User@Electro2026` | SEED_USER_PASSWORD | Bag, checkout, own orders |
| Staff | staff@electronicals.test | `Staff@Electro2026` | SEED_STAFF_PASSWORD | Customer features and fulfilment |
| Admin | admin@electronicals.test | `Admin@Electro2026` | SEED_ADMIN_PASSWORD | Fulfilment and inventory |

Google OAuth requires a Web client with callback `/api/auth/callback/google` on the deployed domain. Users with password accounts can scan a setup QR code in their dashboard. Their next sign-in asks for the authenticator code after verifying the password. Admin uploads use a connected public Vercel Blob store. The Device Advisor is linked from the home page and appears first in Device Finder. It uses the Vercel AI SDK with Vercel AI Gateway and OIDC on Vercel. For local development, set `AI_GATEWAY_API_KEY` or `OPENAI_API_KEY`. Signed-in shoppers get an AI recommendation when the provider is available. Guests and provider failures receive a separately labeled catalogue match. Configure the production credentials in Vercel, run database setup against the hosted database, then build with `npm run build`. Local environment files contain secrets.

If AI Gateway reports that the team cannot make model requests, confirm the team has enabled Gateway access or configure an existing provider key as a Vercel secret. Redeploy after changing environment variables. To verify the model integration, sign in, ask for a device, and check that the result says **AI recommendation**. A **Catalogue match** comes from the store database.

![Database entity relationships](docs/erd.png)

## Routes

| Path | What you can do |
| --- | --- |
| `/` | Explore featured phones, browse by company, and scroll the product shelf. |
| `/products` | Search, filter, and sort the full catalogue. |
| `/products/[id]` | Inspect a device’s photos, options, and specifications. Try `/products/xiaomi-14`. |
| `/compare` | Compare up to three devices. The shortlist survives a refresh. |
| `/finder` | Ask the AI Device Advisor or filter devices by category and budget. |

| More routes | Access |
| --- | --- |
| /register, /login | Signed-out visitors |
| /cart | Public. Review photos, quantities and totals. |
| /checkout, /dashboard | Signed in. Checkout preserves the guest bag across login. |
| /staff | Staff and admin. Fulfilment queues and order status updates. |
| /admin | Admin. Sales metrics, category breakdown and inventory. |

### API reference

Errors use a JSON object with an `error` message. Mutations accept JSON unless specified. Order totals use whole PKR. Checkout uses cash on delivery. Guest bag actions are scoped to the browser’s bag cookie. Checkout creates one order and clears both guest and account items in a database transaction.

| Method | Path | Access | Request | Response |
| --- | --- | --- | --- | --- |
| GET | /api/products | Public | Optional q, category | Active products |
| GET | /api/products/[slug] | Public | Slug | Device |
| POST | /api/products | Admin | slug, name, category, brand, price, description, specs, source, image | Created device |
| PATCH | /api/products/[slug] | Admin | Changed product fields | Updated device |
| DELETE | /api/products/[slug] | Admin | Empty JSON object | Archived |
| POST | /api/register | Public | email, password, Turnstile token | Created |
| GET, POST | /api/auth/[...nextauth] | Varies | Auth.js provider, callback, CSRF and session flows | Session or redirect |
| GET | /api/cart | Signed in | None | Account bag |
| PUT | /api/cart | Signed in | product slug, quantity, optional configuration options or existing variant | Updated bag |
| POST | /api/orders | Customer | recipient, street, city, postal, phone, expectedTotal | Order |
| GET | /api/orders | Customer | None | Own order history |
| GET | /api/orders/[id] | Owner, staff, admin | Order ID | Order with items |
| PATCH | /api/orders/[id] | Staff, admin | status | Updated |
| GET | /api/bestsellers | Public | period = week, month or year | Ranked devices and units sold over 7, 30 or 365 days |
| POST | /api/upload | Admin | PNG, JPEG or WebP bytes, up to 3 MB | Blob URL |
| POST | /api/advisor | Public catalogue matching, signed-in AI recommendation | Optional question, category and maximum budget in PKR | Match details and source, or empty result |

## Coursework

**CS4032 Web Programming · Semester project · Topic 3 — Electronics store with comparison**

Built with Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS. The storefront reads MongoDB through Prisma. Typed Assignment 3 records seed the initial catalogue. The finder validates its inputs on the client, and the comparison shortlist is saved in browser storage.

### Group G26

**Repository owner:** Abdul Raffay (24i-2008)

**Registered topic:** Electronics store with comparison (Topic 3)  
**Backup topic:** Game store (Topic 8)

| Member | Roll number | Repository role |
| --- | --- | --- |
| Abdul Raffay | 24i-2008 | Owner |
| Urba Kaleem | 24i-2108 | Collaborator |
| Abdul Hanan Khan | 24i-2014 | Collaborator |


### Contributions

<!-- PROPOSED SPLIT: check with your group and edit any row that is wrong before submitting. Delete this comment afterwards. -->

| Area | What was built | Key files | Built by |
| --- | --- | --- | --- |
| Frontend (from A3) | Home, catalogue, product page, compare, finder, header/footer, theme | `app/page.tsx`, `app/products/*`, `app/compare`, `app/finder`, `components/*` | All three: Abdul Raffay (home, layout, header/footer, theme), Urba Kaleem (catalogue, product page), Abdul Hanan Khan (compare, finder) |
| Database | Prisma schema (7 models), shared client, seed script, index migrations, ERD | `prisma/schema.prisma`, `lib/prisma.ts`, `prisma/seed.ts`, `prisma/migrations/*`, `docs/erd.png` | Abdul Raffay |
| Authentication | Register (bcrypt), login, logout, Google OAuth, authenticator-app 2FA, Turnstile check | `auth.ts`, `lib/password-login.ts`, `lib/totp.ts`, `app/api/register`, `app/login`, `app/register`, `components/account-form.tsx` | Abdul Raffay |
| Proxy and authorisation | Route protection, `callbackUrl` redirect, role checks (USER/STAFF/ADMIN), ownership checks | `proxy.ts`, `lib/shop.ts` (`member()`) | Abdul Raffay (proxy, role checks), Abdul Hanan Khan (ownership checks) |
| Products API | List with search/filter, get by slug, create, update, archive | `app/api/products/route.ts`, `app/api/products/[id]/route.ts` | Urba Kaleem |
| Cart and checkout | Account cart, guest bag, checkout transaction, order placement | `app/api/cart`, `app/api/orders`, `app/cart`, `app/checkout`, `lib/guest-bag.ts`, `app/shop-actions.ts` | Abdul Hanan Khan |
| Orders | Order history, order detail with ownership check, status updates | `app/api/orders/[id]/route.ts`, `app/dashboard` | Abdul Hanan Khan (history, ownership check), Urba Kaleem (status updates) |
| Admin dashboard | Sales metrics, inventory management, image upload | `app/admin`, `lib/admin-overview.ts`, `app/api/upload`, `app/api/bestsellers` | Urba Kaleem |
| Staff role | Fulfilment queues (To ship, In transit, Closed) | `app/staff` | Urba Kaleem |
| AI feature | Device Advisor using the Vercel AI SDK | `app/api/advisor`, `lib/advisor.ts`, `components/device-advisor.tsx` | Abdul Hanan Khan |
| Security and validation | zod validation, rate limiting, JSON error shape, request size limits | `lib/security.ts`, `lib/shop.ts` | Abdul Hanan Khan (rate limiting, JSON errors), Urba Kaleem (product validation) |
| Docs, deployment and demo | README, API table, Vercel deployment, video | `README.md` | All three (Vercel deployment: Abdul Raffay) |

**Owner contact:** Abdul Raffay (24i-2008) · [@HelloWorldImRafay on GitHub](https://github.com/HelloWorldImRafay)

**Collaborator contact:** Urba Kaleem · [i242108@isb.nu.edu.pk](mailto:i242108@isb.nu.edu.pk)
**Collaborator contact:** Abdul Hanan Khan · [i242014@isb.nu.edu.pk](mailto:i242014@isb.nu.edu.pk)

### Links

| What | Link |
| --- | --- |
| Semester project demo video (12 to 15 min) | <<FILL IN GOOGLE DRIVE LINK, shared as "Anyone with the link, Viewer">> |
| Live deployment | https://electronicals.vercel.app |
| Repository | https://github.com/HelloWorldImRafay/Electronicals |
| Assignment 3 walkthrough (earlier milestone) | [G26 Assignment 3 demo (MP4)](https://github.com/HelloWorldImRafay/Electronicals/releases/download/g26-demo/G26-demo.mp4) |

### AI tools used

The frontend was designed by hand. Codex was used for frontend implementation, backend development, image sourcing, testing, and documentation.
