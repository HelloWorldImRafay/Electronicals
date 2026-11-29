# Electronicals

Browse 45 devices from Apple, Samsung, and Xiaomi. Pick up to three and compare the details that matter to you, from camera lenses and display size to battery life and price.

![Electronicals homepage showing the Galaxy S24 and featured phone carousel](docs/screenshots/home.webp)

## From shortlist to side-by-side

| Browse the catalogue | Compare your picks |
| --- | --- |
| [![Phone catalogue with category filters, prices, and product photos](docs/screenshots/catalogue.webp)](docs/screenshots/catalogue.webp) | [![iPhone 16, Galaxy S24, and Xiaomi 14 specifications side by side](docs/screenshots/compare.webp)](docs/screenshots/compare.webp) |
| Filter by company or category, search by model, and sort by price. | Turn on **Show differences only** to skip specifications your picks share. |

Open a device to inspect manufacturer photos, zoom into details, and explore available finishes and configurations. If you already have a budget, **Device finder** narrows the catalogue by category and maximum price in Pakistani rupees. Prices are illustrative.

## Run locally

Use Node.js 20.9 or later. From the repository root, run:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, run `npm run build` followed by `npm start`. Run `npm run lint` to check the source.

## Routes

| Path | What you can do |
| --- | --- |
| `/` | Explore featured phones, browse by company, and scroll the product shelf. |
| `/products` | Search, filter, and sort the full catalogue. |
| `/products/[id]` | Inspect a device’s photos, options, and specifications. Try `/products/xiaomi-14`. |
| `/compare` | Compare up to three devices. The shortlist survives a refresh. |
| `/finder` | Find devices within a category and budget. |

## Coursework

**CS4032 Web Programming · Assignment 3 · Topic 3 — Electronics store with comparison**

Built with Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS. The frontend reads typed local product records. The finder validates its inputs on the client, and the comparison shortlist is saved in browser storage.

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

| Member | Roll number | Pages | Components | Other work |
| --- | --- | --- | --- | --- |
| Abdul Raffay | 24I-2008 | `/` (home), `not-found` | `SiteHeader`, `SiteFooter`, `Brand`, `DeviceShowcase`, `BrandDirectory`, `Shelf` | Root layout, navbar and footer, Tailwind theme and global styles, project setup, GitHub repo |
| Urba Kaleem | 24I-2108 | `/products`, `/products/[id]` (with `loading.tsx`) | `Catalogue`, `ProductCard`, `ProductImage`, `ProductGallery`, `SpecSheet`, `SpecIcon`, `PageHeading` | Search, category, brand and sort filters, product data and types, dynamic route with `notFound()`, metadata |
| Abdul Hanan Khan | 24I-2014 | `/compare`, `/finder` | `CompareTable`, `CompareTray`, `CompareButton`, `CompareProvider` (compare state), `DeviceFinder` | Compare feature (up to 3 devices, saved in browser storage), finder form with validation errors, responsive testing |

**Owner contact:** Abdul Raffay (24i-2008) · [@HelloWorldImRafay on GitHub](https://github.com/HelloWorldImRafay)

**Collaborator contact:** Urba Kaleem · [i242108@isb.nu.edu.pk](mailto:i242108@isb.nu.edu.pk)
**Collaborator contact:** Abdul Hanan Khan · [i242014@isb.nu.edu.pk](mailto:i242014@isb.nu.edu.pk)

### Project demo

<video controls playsinline preload="none" poster="docs/screenshots/home.webp" src="https://github.com/superiorpuffy/Electronicals/releases/download/g26-demo/G26-demo.mp4"></video>

[Watch or download the G26 demo (MP4)](https://github.com/superiorpuffy/Electronicals/releases/download/g26-demo/G26-demo.mp4)

Individual feature contributions are pending.

**AI tools used:** frontend is designed by hand and Codex for image sourcing, testing, and screenshots. [Project repository](https://github.com/superiorpuffy/Electronicals)
