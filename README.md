# Photobook & Co.

A modern, responsive web application for designing and ordering custom heirloom photobooks and editorial magazines — crafted with **Indian Rupees (`INR ₹`)** as the default currency, curated **occasion presets** (starting with Marriage & Wedding), an interactive **Book Studio**, and an instant **view-only, watermarked PDF proof viewer**.

---

## Features

### Storefront & Occasions
- **Clean Editorial Home Page (`/`)**: Split hero with live 3D hardcover book mockup that updates dynamically when clicking occasion pills (*Wedding*, *Anniversary*, *Travel*, *Baby*, *Birthday*, *Family*). No bulky upload form on the homepage — every CTA opens the dedicated Book Studio preloaded with the selected occasion.
- **8 Curated Occasion Presets**:
  - **Marriage & Wedding** (`wedding`) — Ivory Linen · *Cormorant Garamond* · Rings
  - **Anniversary & Love** (`anniversary`) — Royal Burgundy · *Playfair Display* · Heart
  - **Travel & Honeymoon** (`travel`) — Midnight Navy · *Montserrat* · Compass
  - **Baby & First Year** (`baby`) — Dusty Rose · *Caveat* · Star
  - **Birthdays & Milestones** (`birthday`) — Obsidian · *Cinzel* · Crown
  - **Family & Reunion** (`family`) — Sage Forest · *Lora* · Botanical
  - **Graduation & Yearbooks** (`graduation`) — Slate Blue · *Poppins* · Diamond
  - **Memorial & Tribute** (`memorial`) — Espresso · *Cormorant Garamond* · Moon
- **Lazy-Loaded Template Catalog (`/collections/:slug`)**: Search, filter by format (*photobook* / *magazine*) and series (*18 series*), sort (*featured*, *newest*, *price low–high*, *price high–low*), and paginate across `781` templates. The catalog JSON loads on demand as a separate Vite chunk so non-catalog pages stay fast.
- **Product Configurator (`/:collection/:type/:series/:theme`)**: Gallery with thumbnails and `onError` fallbacks, live price calculator for size, binding, cover finish, page count (`24–100`), gift box, and **Full Customisation (`+₹500`)**.
- **Digital Gift Card Builder (`/gift-card`)**: Live preview card, preset amounts, recipient/sender fields, scheduled delivery date, personal message, and cart confirmation link.
- **Brand & Support Pages**: `/about`, searchable `/faq`, `/ambassador` (with live monthly commission calculator), `/contact`, and `/help/:policy` (`orders`, `refund-policy`, `terms-and-conditions`, `privacy-policy`, `cookies-policy`) plus proper 404 pages for unknown routes and policy slugs.
- **Global Utilities**: Interactive Occasions dropdown menu, mobile drawer, floating live-chat support drawer with quick replies, cookie consent banner, toast notifications, and currency switcher (`INR ₹`, `USD $`, `GBP £`, `EUR €`, `AUD $`).

### Interactive Book Studio (`/studio/:productId`)
- **Photo Upload & Compression**: Drag & drop or file picker (`JPG`, `PNG`, `WebP`) with client-side `<canvas>` resizing/compression (`maxDim = 1100px`, JPEG quality `0.78`) to keep drafts fast and storage-friendly.
- **Cover Customisation**:
  - **12 Luxury Cover Colors** + custom HTML color picker.
  - **7 Famous Curated Cover Fonts** (loaded via Google Fonts): *Playfair Display*, *Cormorant Garamond*, *Cinzel*, *Lora*, *Montserrat*, *Poppins*, and *Caveat*.
  - **12 Vector Cover Symbols / Motifs**: *None*, *Heart*, *Rings*, *Star*, *Botanical*, *Compass*, *Journey (Plane)*, *Crown*, *Camera*, *Sun*, *Moon*, and *Diamond* (drawn cleanly via Lucide icons in UI and vector paths on the PDF canvas).
  - Editable cover title, subtitle/date, and cover photo.
- **Flexible Page Layouts & Auto-Reflow**: Switch the entire book between **`1`, `2`, `3`, or `4` images per page**, or customize individual spreads (`full-bleed`, `two-up`, `three-up`, `four-up`, `text-story`).
- **Auto-Fill, Add, Duplicate & Delete Pages**: One-click auto-fill across all photo pages, duplicate/delete controls, and bottom page-strip navigation.
- **Per-Page Text**: Add custom headings and captions/notes/vows on every single page.
- **Save & Resume Drafts**: Persist drafts to `localStorage` with quota error handling (`saveProject()` writes synchronously and alerts if storage is full).
- **Full Customisation Upgrade (`+₹500`)**: Flat **₹500** extra per book (available in the Studio, Product Configurator, and Home CTA) for dedicated designer layout review, color retouching, and unlimited proof revisions before print.

### Protected Non-Downloadable PDF Proof Viewer
- Generates a **real multi-page PDF document** internally in memory using **`jsPDF`** (displays exact page count & byte size, e.g., `4 pages · 404 KB PDF generated`).
- Renders every page (Front Cover + all interior pages) onto high-DPI HTML `<canvas>` elements with:
  - Repeating diagonal **`PREVIEW ONLY · PHOTOBOOK & CO.`** watermark baked into the canvas pixels.
  - **No download button, no print button, no exposed PDF `blob:` URL**.
  - Disabled right-click (`onContextMenu`) and `user-select: none` / `pointer-events: none` on the canvas surface.
- **Direct In-Place Editing**: Right beside the preview, edit **Page Text** (heading & caption per page), **Cover** (color, font, symbol, title, subtitle), or **Layout** (`1/2/3/4` images per page & `+₹500` Full Customisation toggle) — the PDF proof regenerates automatically.

### Cart, Promo Codes & Account
- **Persistent Cart (`/cart`)**: Quantity controls, gift box toggle, Full Customisation badge, physical-items-only free-shipping progress bar (`₹6,300` / `$75` threshold), promo code validation, demo checkout form (defaults to **India**), and order confirmation with `crypto.randomUUID()` IDs (`PBC-XXXXXXXX`).
- **Account Dashboard (`/profile/information`)**: Local sign-in, **Saved Projects** (resume directly into Studio or delete), **Order History** (formatted in each order's original `ord.currency`), and profile info.

---

## Tech Stack

- **Framework:** React 19 + TypeScript 5
- **Build Tool:** Vite 6
- **Routing:** React Router DOM v7
- **PDF Generation:** `jsPDF`
- **Icons:** `lucide-react`
- **Typography:** Local UI fonts (`public/fonts/mainFont.ttf`, `secondFont.ttf`, `sansSF.ttf`) + Google Fonts for book cover typography
- **Media:** Original local editorial photography in `public/images/` (faceless lifestyle, flat-lays, wedding hands portrait, keepsake box, and branded gift card)

---

## Project Structure

```text
photobook-and-co/
├── index.html                        # App title, meta, SVG favicon & Google Fonts
├── package.json                      # Scripts & dependencies
├── tsconfig.json                     # Strict TypeScript configuration
├── vite.config.ts                    # Vite config
├── public/
│   ├── favicon.svg                   # p&c brand icon
│   ├── fonts/
│   │   ├── mainFont.ttf              # Primary UI body font
│   │   ├── secondFont.ttf            # Display / heading / button UI font
│   │   └── sansSF.ttf                # Secondary UI font
│   └── images/
│       ├── footer-bg.jpg             # Footer background photo
│       ├── gift-card-bow.jpg         # Photobook & Co. gift card artwork
│       ├── ig-1.jpg                  # Faceless Bali travel book lifestyle shot
│       ├── ig-2.jpg                  # Faceless Beach Days book lifestyle shot
│       ├── ig-3.jpg                  # Faceless Paris book lifestyle shot
│       ├── ig-4.jpg                  # Italy cafe book flat-lay
│       ├── magazine-early-access.jpg # Editorial magazine spread image
│       ├── slide-1.jpg               # Open archival travel books flat-lay
│       ├── slide-2.jpg               # Overhead hands on layflat coastal spread
│       ├── slide-3.jpg               # Photobook & Co. nightstand keepsake box
│       ├── story-img.jpg             # Travel book trio flat-lay
│       ├── wedding-cover.jpg         # Faceless Indian wedding hands cover photo
│       └── featured/                 # Local template thumbnails & hover images
└── src/
    ├── main.tsx                      # Entry point
    ├── App.tsx                       # Router, KeyedStudioPage & NotFoundPage
    ├── styles/
    │   └── theme.css                 # Palette tokens, fonts, pill buttons & utilities
    ├── types/
    │   └── index.ts                  # TypeScript interfaces & unions
    ├── data/
    │   ├── content.ts                # Occasions, fonts, symbols, palettes, FAQs, policies
    │   ├── featured.json             # 10 featured template items
    │   └── catalog.json              # 781 templates (lazy-loaded chunk)
    ├── context/
    │   └── StoreContext.tsx          # Cart, promos, orders, drafts, account, currency, toast
    ├── utils/
    │   ├── catalog.ts                # Lazy catalog loader, price calculator & formatters
    │   └── pdfGenerator.ts           # Offscreen canvas renderer + jsPDF proof builder
    ├── components/
    │   ├── ActionButton.tsx          # Reusable pill button / link component
    │   ├── BrandMarks.tsx            # p&c Photobook & Co. logo & star marks
    │   ├── CoverSymbols.tsx          # Cover motif SVG icons + Canvas vector drawer
    │   ├── Footer.tsx                # Footer, newsletter & currency selector
    │   ├── Header.tsx                # Sticky header, announcement ribbon & occasions menu
    │   ├── ProductCard.tsx           # Template card with dual-image hover swap
    │   ├── ProtectedPdfViewer.tsx    # Non-downloadable watermarked PDF modal & inline editor
    │   └── Widgets.tsx               # Cookie banner, live chat drawer, modal & toast
    └── pages/
        ├── HomePage.tsx              # Clean hero, occasions, studio highlights, reviews & gift card
        ├── CollectionPage.tsx        # Searchable/filterable 781-template catalog
        ├── ProductDetailPage.tsx     # Product gallery, specs & +₹500 customisation toggle
        ├── StudioPage.tsx            # Full photobook editor & PDF proof launcher
        ├── GiftCardPage.tsx          # Interactive digital gift card builder
        ├── CartPage.tsx              # Cart, promo codes, shipping bar & demo checkout
        ├── AccountPage.tsx           # Local sign-in, saved drafts & order history
        └── ContentPages.tsx          # About, FAQ, Ambassador, Contact & Policy pages
```

---

## Routes

| Route | Description |
| :--- | :--- |
| `/` | Clean editorial Home Page with live hardcover occasion mockup |
| `/studio/:productId` | Full Photobook & Magazine Studio (`?occasion=wedding&fullCustom=true&project=<id>`) |
| `/collections/:slug` | Template catalog (`all`, `gifting`, `photobooks`, `magazines`, `travel`, `national-parks`, `moments`, `romance`, `summer-edit`, `yearbooks`, `baby`) |
| `/:collection/:type/:series/:theme` | Product detail & quick configurator |
| `/gift-card` | Interactive digital gift card builder |
| `/cart` | Shopping cart, promo codes & demo checkout |
| `/profile/information` | Account login, saved projects & order history |
| `/about` | Brand story, sustainability & craftsmanship |
| `/faq` | Searchable FAQ accordion |
| `/ambassador` | Creator program & monthly earnings estimator |
| `/contact` | Support contact info & inquiry form |
| `/help/:policy` | Policy pages (`orders`, `refund-policy`, `terms-and-conditions`, `privacy-policy`, `cookies-policy`) |

---

## Pricing, Currencies & Promo Codes

- **Default Currency:** `INR ₹` (`1 USD = ₹84`, formatted with Indian grouping `en-IN`, rounded to whole rupees, e.g. `₹2,771`).
- **Other Supported Currencies:** `USD $`, `GBP £`, `EUR €`, `AUD $` (switchable from the footer).
- **Full Customisation Fee:** Flat **`₹500`** extra (`FULL_CUSTOMIZATION_FEE_INR = 500` in `src/data/content.ts`).
- **Free Shipping Threshold:** Orders containing physical books totaling **`₹6,300`** (`$75` base) or more qualify automatically. Digital gift cards alone always ship free.
- **Add-Ons:**
  - Large Size (`10 × 12 in`): `+$14` base (auto-converted to active currency)
  - Layflat Binding (`380gsm 180° flat`): `+$14` base
  - Soft Touch / Woven Linen Cover: `+$6` / `+$18` base
  - Signature Keepsake Gift Box: `+$12.99` base
  - Full Customisation Service: `+₹500`

### Built-in Demo Promo Codes
| Code | Effect |
| :--- | :--- |
| `WEDDING15` | 15% off order subtotal |
| `WELCOME15` | 15% off order subtotal |
| `PHOTO10` | 10% off order subtotal |
| `FREESHIP` | Free express shipping |

---

## Getting Started

### Prerequisites
- **Node.js** `20+` (tested with Node `24.14.1`)
- **npm** `10+`

### Install & Run
```bash
# Install dependencies
npm install

# Start local development server (http://localhost:5173)
npm run dev

# Type-check strictly without emitting
npx tsc --noEmit

# Build production bundle into dist/
npm run build

# Preview production build locally (http://localhost:4173)
npm run preview
```

---

## Customisation Guide

Most business settings live inside **`src/data/content.ts`**:
- **Change Full Customisation Fee:** Edit `FULL_CUSTOMIZATION_FEE_INR`.
- **Add / Edit Occasions:** Update the `OCCASIONS` array (title, subtitle, cover color, text color, default font, symbol, image).
- **Manage Cover Fonts:** Edit `FAMOUS_FONTS` and include matching font weights in `index.html`.
- **Manage Cover Colors:** Edit `COVER_PALETTES`.
- **Add Cover Symbols:** Add the ID in `src/types/index.ts` (`CoverSymbolId`), list it in `COVER_SYMBOLS`, and implement its icon + canvas path in `src/components/CoverSymbols.tsx`.
- **Manage Promo Codes:** Edit `PROMO_CODES`.
- **UI Colors & Fonts:** Edit CSS custom properties in `src/styles/theme.css`.

---

## Browser Storage (`localStorage`)

All interactive state is persisted locally under `pbc_*` keys:
- `pbc_cart` — Active shopping cart items
- `pbc_promo` — Applied promo code
- `pbc_currency` — Selected currency (`INR` default)
- `pbc_projects` — Saved Studio drafts (with compressed images)
- `pbc_orders` — Demo order history
- `pbc_user` — Signed-in profile
- `pbc_cookie_consent` — Cookie banner preference (`accepted` / `declined`)

---

## Client-Side Scope & Production Checklist

This repository is a complete **frontend storefront and Studio prototype**. Checkout, account auth, saved drafts, order history, newsletter/contact forms, live chat, and PDF proof generation all run entirely in the browser with no real payments charged.

Before launching with real customer orders, connect a backend to:
1. **Payments & Orders:** Replace demo checkout with Razorpay/Stripe and validate prices, promo codes, and `₹500` add-ons server-side.
2. **Photo & PDF Pipeline:** Upload original full-resolution photos to object storage (S3/R2/GCS) and generate print-ready CMYK/bleed master PDFs on the server (keeping watermarked low-res proofs for the viewer).
3. **Authentication & Database:** Replace `localStorage` auth/projects/orders with persistent accounts and cloud drafts.
4. **Email & Notifications:** Connect transactional emails for order confirmations, gift card scheduling, and contact submissions.
5. **Quality Tooling:** Add ESLint and Vitest unit tests covering `calculateBookPrice`, `formatPrice`, promo logic, and page reflow.
