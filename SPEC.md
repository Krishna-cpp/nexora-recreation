# NEXORA — Full Website Specification (for a blind rebuild)

> Paste this whole file into Claude Code, or save it in your project as `SPEC.md` and tell Claude Code: "Build the site exactly as described in SPEC.md."
> **[SEEN]** means the detail was taken directly from screenshots. **[INFERRED]** means the page or detail wasn't visible, so build it in the same style.

---

## 0. What this site is

NEXORA is a premium, *curated* consumer-electronics store based in India. All prices are in ₹ and use Indian digit grouping (₹1,64,999). The store sells a small selection (24 devices in 6 categories) plus a custom-PC builder. Its tone is calm, editorial and confident, like Apple's site combined with a design magazine.

**Visual signature (applies everywhere):**
1. Very large, tightly tracked sans-serif headlines.
2. One or two words per headline set in an *italic serif* (for example "Pocket-sized *flagships*", "What people are *actually* buying", "Built to be *held.*", "*Only when it's worth it.*").
3. Tiny UPPERCASE monospace "eyebrow" labels with wide letter-spacing, often preceded by a short horizontal dash: `— CUSTOMERS`, `— THE DROP`, `— SPOTLIGHT`, `— CUSTOM PC`.
4. Rounded cards (radius 20–28px), lots of whitespace, soft shadows.
5. One accent colour: periwinkle/indigo blue.
6. The page alternates between **dark sections** (hero, spotlight, footer) and **light off-white sections** (everything else).

---

## 1. Tech stack

- Next.js 14+ (App Router), TypeScript, Tailwind CSS
- Framer Motion for component animation and page transitions
- GSAP + ScrollTrigger for pinned and scroll-scrubbed sections
- Lenis for smooth scrolling
- @react-three/fiber + drei for the hero 3D ring and the PC-builder 3D preview (load both lazily with `dynamic(..., { ssr:false })`)
- Zustand (persisted to localStorage) for cart, wishlist, PC build, and the dismissed announcement bar
- lucide-react for icons
- Images: Unsplash photos of real devices through `next/image`. Product photos should look like real hands-on shots (phone held in a hand, device on a desk), not studio renders.

### Fonts (next/font/google)
| Role | Font | Usage |
|---|---|---|
| Display + UI | **Inter Tight** | Headlines 600–700 weight, letter-spacing −0.04em, line-height 0.95–1.05. Body 400–500. |
| Accent italic | **Instrument Serif** (italic) | Single accent words inside headlines, and the second line of the newsletter heading |
| Labels | **JetBrains Mono** | Eyebrows, brand names on cards, badges, stock counts, copyright line. 10–11px, uppercase, letter-spacing 0.15–0.2em |

### Colour tokens
```
--bg-dark:        #0a0a0c   (hero, spotlight)
--bg-footer:      #1f2227 → #2b2f36 (slate charcoal, very subtle vertical gradient)
--bg-light:       #f3f4f6   (off-white with a hint of cool grey)
--surface:        #ffffff   (cards on light bg)
--text-dark:      #111114
--text-light:     #f5f5f7
--muted-dark-bg:  #8a8a93
--muted-light-bg: #9a9ca3
--line-light:     rgba(0,0,0,0.08)
--line-dark:      rgba(255,255,255,0.10)
--accent:         #5b6cff   (buttons, "VIEW" cursor, selected radio, prices in PC builder)
--accent-soft:    #eef0ff   (tint behind "Special Offer" tag)
--accent-glow:    #2a4bff   (hero floor glow)
--brand-violet:   #7b6cf6   (mono brand labels in PC builder, testimonial quote marks)
--star:           #f5a524
```

### Global layout
- Content max-width ≈ 1200–1280px, centered, with 24px side padding on mobile.
- Section vertical padding ≈ 128px on desktop and 80px on mobile.

---

## 2. Global elements (on every page)

### 2.1 Announcement bar [SEEN]
- A full-width strip at the very top, about 32px tall.
- Centered monospace text, about 11px: `✦ Welcome to NEXORA — UI Reverse Engineering Challenge. Good luck!` The ✦ is a small blue sparkle.
- A small `×` close button sits at the far right. Clicking it collapses the bar with a height animation and remembers the choice in localStorage.
- On dark pages the bar is dark with light text. On light pages it is light with grey text.

### 2.2 Header / navbar [SEEN]
- Sticky. It starts transparent, then gains a frosted-glass background (`backdrop-blur`, about 70% background opacity, bottom hairline) once you scroll more than 20px.
- **Left:**
  - Logo: a rounded square (about 28px, radius 8px) with a white bold "N" on near-black, followed by the lowercase wordmark **"nexora"** in medium weight.
  - Nav links (14px, muted colour, darken on hover): **Shop ▾**, **New in**, **PC Builder**, **Offers**.
  - "Shop ▾" opens a mega-menu dropdown on hover: 6 category tiles (image thumbnail, name, device count) and a "Browse all" link.
- **Center/right:** a pill search field about 280–320px wide.
  - Magnifier icon, then the placeholder `Search devices, brands…`, with a small `/` key-hint badge at the right end.
  - Pressing `/` anywhere focuses it. Typing opens a dropdown with live product results (thumbnail, name, price) and keyboard navigation (↑ ↓ Enter, Esc).
- **Right:** a heart icon (wishlist), a bag icon (cart) with a small count badge, and a **"Sign in"** pill button. The button is white with dark text on dark pages and near-black with white text on light pages.
- On dark pages (home hero) all header text is white. On light pages it is dark.
- Mobile: the nav collapses into a hamburger that opens a full-screen sheet.

### 2.3 Custom cursor [SEEN]
- A ~28px thin circular ring follows the mouse with slight lag (spring).
- The normal arrow stays visible inside the ring.
- Over links and buttons the ring grows to ~40px.
- Over **product images** the ring turns into a **solid accent-blue (#5b6cff) circle about 64px wide** with the word **`VIEW`** in white mono text in its center.
- Hide the custom cursor on touch devices.

### 2.4 Footer [SEEN] (identical on every page)
The background is dark slate charcoal (#1f2227 to #2b2f36). A thin **blue gradient hairline** (1–2px) runs across the very top edge.

**A. Newsletter block — "The Drop"** (two columns)
- **Left column:**
  - Eyebrow: `— THE DROP`
  - Line 1: **"One email a week."** in bold white Inter Tight, about 56px, tight tracking.
  - Line 2: ***"Only when it's worth it."*** in Instrument Serif italic, about 56px, light grey (#c9cbd1).
- **Right column:**
  - A large borderless email input with placeholder `you@domain.com` (about 20px, grey) and only a bottom-border underline.
  - At the right end of the underline sits a **white circular button (~40px) with a dark → arrow**.
  - Below it, 12px grey helper text: *New launches, restocks and the occasional honest "skip this one". Unsubscribe any time.*
  - On submit, validate the email. Then show a success state: the arrow becomes a ✓ and the text changes to "You're on the list."
- A thin horizontal divider sits below the block.

**B. Link columns** (4 columns)
1. **Contact** (no heading). Each item has a small icon on its left:
   - 📍 `NEXORA HQ, Koramangala, Bangalore 560034`
   - 📞 `+91 1800-NEXORA`
   - ✉️ `support@nexora.com`
   - Below these: four **circular outlined social icons** (~36px): Instagram, Twitter/X, YouTube, LinkedIn.
2. **SHOP** (mono heading): Smartphones, Laptops, Headphones, Smartwatches, Tablets, Accessories
3. **ACCOUNT**: Profile, Orders, Wishlist, Cart, Sign in, Create account
4. **COMPANY**: About, Contact, FAQ, Offers

Link text is 14px, medium weight, light grey, and turns white on hover.

**C. Giant wordmark**
- The word **"nexora"** in lowercase, extra-bold Inter Tight, spanning the full content width (font-size about 22vw).
- It is filled with a **vertical gradient from white (top) to grey-blue (#9aa3b5) at the bottom**, with a faint glow.
- The bottom of the letters is clipped by a thin horizontal line.
- Optional: the letters rise 40px and fade in as the footer enters the viewport.

**D. Bottom bar**
- Right: `BACK TO TOP` in mono, followed by a small circular outlined button with an ↑ arrow. Clicking it smooth-scrolls to the top.
- Left: `© 2026 NEXORA TECHNOLOGIES PVT. LTD.` in mono, grey, about 10px.

> Note: the screenshots show a faint diagonal repeating watermark ("NEXUS UI CHALLENGE | TEAM-047 · ff037f | time"). That is the challenge's tracking overlay, **not part of the design**, so do not build it.

---

## 3. HOME PAGE `/`

Sections in order:

### 3.1 Hero: 3D category ring [SEEN] (dark, 100vh)
- **Background:**
  - Near-black (#0a0a0c) with tiny drifting white particles/stars (about 150 points, slow drift, low opacity).
  - At the bottom center, a **glowing blue elliptical floor disc**: a dark glossy platform with a bright blue rim light (#2a4bff) and a soft blue radial glow spreading upward.
  - Lying flat on the floor, in perspective, a **huge outlined "nexora" wordmark** (thin stroke, ~10% opacity).
- **The ring:**
  - 6 tall rounded image cards (portrait, about 3:4, radius 24px) arranged on a horizontal circle, one per category.
  - The front card is the largest, faces the camera, and is fully opaque. Cards rotate away in 3D toward the sides and back, getting smaller, darker and more transparent.
  - Each card shows a faint reflection on the floor below it.
  - The front card in the screenshot is a white card with an iPhone lying on it. To its right, angled away, are a headphones card (mustard background) and a laptop card (purple). To its left is a dark red/maroon tablet card.
- **Interaction:**
  - Drag horizontally (mouse or touch) to spin the ring, with inertia, then snap to the nearest card.
  - Mouse wheel over the hero and ← → keys also rotate it.
  - When idle, it auto-advances every ~5s.
  - Clicking the front card opens that category.
- **Left text column** (vertically centered, ~35% width). It changes with the active card: old text slides up and fades out, new text slides up from a mask.
  - Eyebrow: `01 / 06 — SMARTPHONES` (number in grey, category name in accent blue)
  - Headline line 1 (bold sans, ~80px): **Pocket-sized**
  - Headline line 2 (serif italic, ~80px): ***flagships***
  - Sub (16px, grey): *Flagship cameras, titanium frames, all-day silicon.*
  - Buttons: a white pill **"Shop smartphones"** with a small blue circle arrow inside on the right, plus a plain text link **"Browse all 6 categories"**.
  - Copy for the other 5 cards [INFERRED]:
    - Laptops: "Desk-sized *power*", sub "Pro silicon, all-day batteries, studio-grade screens."
    - Headphones: "Silence, *tuned*", sub "Class-leading ANC and lossless-ready drivers."
    - Smartwatches: "Health on your *wrist*"
    - Tablets: "Canvas-sized *ideas*"
    - Accessories: "The small things, *done right*"
- **Bottom bar** (full width, pinned to the bottom of the hero):
  - Left/center: 6 tabs in a row, each with a mono number above the name: `01 Smartphones`, `02 Laptops`, `03 Headphones`, `04 Smartwatches`, `05 Tablets`, `06 Accessories`.
  - The active tab is white and the others grey. A thin blue line above the active tab fills left to right as the auto-advance timer runs.
  - Right: `▷ DRAG THE RING` in mono, then a vertical thin line with `SCROLL` (mono).
- **Mobile:** replace the 3D ring with a swipeable card stack.

### 3.2 Brand marquee [SEEN] (light)
- An infinite horizontally scrolling strip of brand names: **Apple • Samsung • Sony • OnePlus • Google • Bose • Dell …**
- The text is enormous (~120px), bold, and extremely faint (light grey on the off-white background, almost embossed).
- A small **accent-blue dot** separates each name.
- The strip scrolls slowly to the left and speeds up slightly with scroll velocity.

### 3.3 Manifesto + stats [SEEN] (light)
- A big paragraph (~52px, weight 600, tight leading, max-width ~900px) that reveals **word by word as you scroll**. Every word starts very light grey (#cfd1d6) and turns black (#111) as the scroll progresses (GSAP scrub):
  > We carry fewer devices than a marketplace — on purpose. Every one is sourced from the brand, checked against its serial, and shipped sealed with the full warranty. Less scrolling. More certainty.
- Below it, a 4-column stats row. Each stat has a big number (~44px, medium weight) with a tiny grey label underneath. The numbers count up when they enter view.
  - **24**: Flagship devices in stock
  - **6**: Curated categories
  - **24h**: Dispatch window
  - **7-day**: Replacement guarantee

### 3.4 Category bento grid [SEEN] (light background, image cards)
- A 3-column asymmetric grid with a 16px gap:
  - Row 1–2, left column: **Smartphones** (tall, spans 2 rows; phone lying on a grey desk next to a laptop)
  - Row 1, right (spans 2 columns): **Laptops** (dark purple laptop keyboard close-up)
  - Row 2, right (spans 2 columns): **Headphones** (black headphones on a mustard-yellow background)
  - Row 3: **Smartwatches** (watch with a gold face on dark), **Tablets** (tablet with colourful screen), **Accessories** (white MagSafe puck and cable on bright orange-red; slightly wider)
- **Every card:**
  - Radius 24px, full-bleed photo, dark gradient from the bottom.
  - Small round translucent icon chip at the top-left (category icon).
  - Mono index at the top-right (`01`–`06`).
  - Bottom-left: a mono label like `4 DEVICES`, then a big white bold title.
  - Hover: the image scales to 1.05, and a white circular ↗ arrow button fades in at the bottom-right.
  - Click goes to `/products?category=smartphones` (or `/products/category/smartphones`).
- Device counts must add up to 24, e.g. 5 / 2 / 5 / 3 / 2 / 7.

### 3.5 "What people are *actually* buying" [SEEN] (light)
- Eyebrow `— TRENDING`. Headline ~56px with *actually* in serif italic.
- 4 product cards in a row, using the **Product Card** component (§4.3):
  1. Samsung Galaxy Z Fold 6, ★4.7 (134), **₹1,64,999** (MRP ₹1,79,999)
  2. Apple iPhone 16, `NEW` badge, ★4.7 (456), **₹79,900** (MRP ₹89,900)
  3. iPad Pro M4 12.9", ★4.9 (211), **₹1,09,900** (MRP ₹1,19,900)
  4. Apple Watch Series 10, ★4.8 (445), **₹45,900** (MRP ₹49,900)
- Centered below: a text link **"See all editor's picks"** with a small black circle → arrow.

### 3.6 Spotlight: "Built to be *held.*" [SEEN] (dark, pinned horizontal scroll)
- The section pins for about 300vh. Vertical scrolling slides a row of big cards horizontally from right to left (GSAP ScrollTrigger scrub).
- **Left fixed column (~25%):**
  - Eyebrow `— SPOTLIGHT`
  - Headline "Built to be" (white bold), then ***held.*** (serif italic in accent blue)
  - Small grey paragraph: *The devices our team reaches for first. Scroll to move through them — each opens with full specs and live stock.*
  - A short progress line that fills as you scroll through.
- **Cards** (~520×560px, radius 24px):
  - Full-bleed hands-on photo with a dark bottom gradient. Mono index at the top-left (`01`, `02`).
  - Bottom: mono brand `APPLE`, a huge white product name (~48px), a row of glassy spec chips (translucent white, blur, 12px text), the price, and a white circle → button at the bottom-right.
  - Cards:
    - **iPhone 16 Pro Max**: chips `Apple A18 Pro` · `6.9" Super Retina XDR OLED, 120Hz` · `8GB`, price **₹1,34,900**
    - **MacBook Pro 16" M4 Max**: chips `Apple M4 Max` · `16.2" Liquid Retina XDR, 120Hz` · `36GB`, price **₹2,99,900**
    - [INFERRED] Samsung Galaxy S25 Ultra, Sony WH-1000XM5, AirPods Pro 2, Galaxy Watch Ultra, each with realistic specs and prices.

### 3.7 Customer testimonials [SEEN] (light)
- A two-column layout.
- **Left column (~25%):**
  - Eyebrow `— CUSTOMERS`.
  - A vertical list of 3 customers. Each has a **round avatar (~28px) showing the initial letter** and the name beside it:
    - `P` Priya Mehta
    - `A` Arjun Sharma
    - `R` Rahul Verma
  - The **active** customer has a dark filled avatar (#3a3d45, white letter) and dark name text. Inactive customers have pale grey avatars and grey names.
  - Clicking a name switches the quote. The quotes also auto-cycle every ~6s.
- **Right column:**
  - A large **closing quote mark "99" glyph** in outlined violet/blue (#7b6cf6, ~40px).
  - The quote in big bold Inter Tight (~44px, line-height 1.1, tracking −0.03em, dark grey):
    > My watch strap arrived scratched. Replacement shipped the same afternoon — I didn't even have to send a photo twice.
  - Below it: a short 32px horizontal line, then the name **Rahul Verma** (14px, medium weight), then mono grey text `BOUGHT APPLE WATCH SERIES 10`.
  - Switching quotes cross-fades and slides up word by word.
  - [INFERRED] Other quotes:
    - Priya Mehta, `BOUGHT IPHONE 16 PRO MAX`: "Sealed box, serial matched on the invoice, delivered next morning. This is how buying a phone should feel."
    - Arjun Sharma, `BOUGHT MACBOOK PRO 16"`: "They told me to skip the higher-RAM model because I didn't need it. Saved ₹40,000. Coming back for everything."

### 3.8 Footer (see §2.4)

---

## 4. CATALOGUE PAGE `/products` [SEEN] (light)

URL patterns seen in the browser status bar: `/products/samsung-galaxy-z-fold-6` and `/products/oneplus-buds-pro-2`. Product pages use **slug** routes.

### 4.1 Page header
- Left: **"Explore Catalogue"** (bold, ~44px). Under it in small grey text: `Showing 6 of 6 premium electronics`. This updates live with the number of filtered results ("Showing 5 of 5…").
- Right, aligned with the top of the grid:
  - A pill search input with a magnifier icon and the placeholder `Search in catalogue…` (filters live as you type).
  - A sort control showing **"Newest First"** with a small ⇅ icon. Options: Newest First, Price: Low to High, Price: High to Low, Top Rated, Most Reviewed.

### 4.2 Filters sidebar (left, ~220px, sticky)
- A white rounded card (radius 16px) with a soft shadow and 20px padding.
- **Header row:** a funnel icon with **"Filters"** (16px, medium weight) on the left. On the right, a small accent-blue **"↻ Reset"** link.
- **CATEGORY** (mono label, grey): a radio list with
  - All Categories (default)
  - Accessories
  - Headphones
  - Laptops
  - Smartphones
  - Smartwatches
  - Tablets
  The selected radio is filled accent blue, and its label turns accent blue.
- **BRAND**: radios for All Brands, Apple, Bose, Dell, OnePlus, Samsung. The list has a max height with its own thin scrollbar (more brands below: Sony, Google…).
- **PRICE RANGE (₹)**: two small inputs side by side with placeholders `Min` and `Max`.
- **CUSTOMER RATING**: a selectable list with 4 Stars & Above, 3 Stars & Above, 2 Stars & Above.
- **"Apply Filters"**: a full-width accent-blue (#5b6cff) button with white text, radius 8px, 44px tall.
- In the screenshot, category and brand radios update the grid instantly. Price and rating apply when you click the button.
- On mobile the sidebar becomes a bottom sheet opened by a "Filters" button.

### 4.3 Product Card component (used in the catalogue and on the home page)
- White card, radius 20px, padding 0. It lifts with a soft shadow on hover.
- **Image area** (top, aspect ~1:1.05, radius 20px on the top corners):
  - A real hands-on product photo, `object-cover`. It zooms slightly on hover.
  - Top-left: a `NEW` badge (tiny dark pill, white mono 9px text) when the product is new.
  - Top-right: a white circular heart button (~32px) that toggles the wishlist. The heart fills red/black and animates with a pop.
  - Hovering the image swaps the cursor to the blue **VIEW** circle (§2.3). Clicking goes to `/products/[slug]`.
- **Body** (16px padding):
  - Row 1: mono brand label, uppercase, grey (`SAMSUNG`, `APPLE`, `ONEPLUS`).
  - Row 2: product name (15px, medium weight) on the left, `★ 4.7 (134)` on the right (small, with an amber star).
  - Row 3: price (**₹1,64,999**, 20px, semibold), with the struck-through MRP (`₹1,79,999`, 11px grey) below it.
  - Bottom-right: a **black circular "+" button** (~36px). **On card hover it expands into a black pill reading "+ Add"** (width animation). Clicking it adds the item to the cart, bumps the badge on the header bag icon, and shows a toast/drawer.

### 4.4 Grid
- 3 columns on desktop, 2 on tablet, 1 on mobile. Gap 24px.
- Products visible in the screenshots:
  | Name | Brand | Rating | Price | MRP | Badge |
  |---|---|---|---|---|---|
  | Samsung Galaxy Z Fold 6 | Samsung | 4.7 (134) | ₹1,64,999 | ₹1,79,999 | — |
  | Apple iPhone 16 (blue) | Apple | 4.7 (456) | ₹79,900 | ₹89,900 | NEW |
  | Samsung Galaxy S25+ (blue) | Samsung | 4.7 (213) | ₹99,999 | ₹1,09,999 | NEW |
  | OnePlus 13 (dark green, round camera) | OnePlus | — | — | — | NEW |
  | Samsung Galaxy S25 Ultra (titanium grey) | Samsung | — | — | — | — |
  | iPhone 16 Pro (desert gold) | Apple | — | — | — | NEW |
  | OnePlus Buds Pro 2 (red background) | OnePlus | 4.5 (287) | ₹9,999 | ₹11,999 | NEW |
- Build the full 24-device dataset in `/data/products.ts` with these fields: `slug, name, brand, category, price, mrp, rating, reviews, isNew, images[], specs{}, chips[], stock, description, createdAt`.
- Filter changes animate the grid with layout animation (Framer Motion `layout`, items fade/scale in and out).
- Empty state: "No devices match these filters." with a Reset button.

---

## 5. PRODUCT DETAIL `/products/[slug]` [INFERRED — same style]
- Breadcrumb in mono: `SHOP / SMARTPHONES / GALAXY Z FOLD 6`.
- Left (~55%): an image gallery with one large rounded image and a thumbnail strip. Click to zoom.
- Right:
  - Mono brand, product name (~48px bold), rating with review count.
  - Price with struck MRP and a "% off" chip.
  - Spec chips (same style as the Spotlight cards).
  - Colour/storage selectors as pills.
  - Stock line in mono (`12 LEFT · DISPATCH IN 24H`).
  - **Add to Cart** (black pill, full width) and a **Wishlist** (outline circle) button.
  - Trust rows: sealed & serial-checked, full brand warranty, 7-day replacement.
- Below: a full specs table (2 columns, hairline rows), then a "You might also like" row of Product Cards.

---

## 6. PC BUILDER `/pc-builder` [SEEN] (light)

### 6.1 Header
- Eyebrow `— CUSTOM PC`, then the headline **"Build your PC"** (bold, ~48px, tight).

### 6.2 Three-column layout
**Left column: slot list (~180px).** A vertical list of 8 rounded tiles (radius 12px, ~56px tall). Each tile shows the slot name (14px, medium weight) with the selected part name below it in small grey text, or `Not chosen`:
1. Processor
2. Motherboard
3. Memory
4. Graphics card
5. Cooler
6. Power supply
7. Case
8. Storage

The active slot tile has a white background and a visible 1px border/outline. Inactive tiles are flat and translucent. Once a slot has a part, show a small ✓ and the part name.

**Middle column: part options** (2-column grid of cards for the active slot)
- Each card is white, radius 16px, 1px light border, 20px padding:
  - Mono brand label in **violet** (`VERTEX`, `COREX`)
  - Part name (16px, semibold)
  - A row of small grey spec chips
  - Price (16px, semibold)
  - Mono stock count at the bottom-right (`60 left`)
- Hover adds a darker border. The selected card gets an accent border and a ✓.
- Processor options seen:
  | Brand | Name | Chips | Price | Stock |
  |---|---|---|---|---|
  | VERTEX | Vertex V5 8600 | 6 cores · Socket V7 · 65 W | ₹18,900 | 60 left |
  | VERTEX | Vertex V9 9900X | 12 cores · Socket V7 · 140 W · Unlocked | ₹44,900 | 60 left |
  | COREX | Corex C5 14500 | 14 cores · Socket C17 · 80 W | ₹21,900 | 60 left |
  | COREX | Corex C9 14900K | 24 cores · Socket C17 · 180 W · Unlocked | ₹52,900 | 59 left |
- [INFERRED] Create 4 fictional options for each other slot, with compatibility rules:
  - Motherboards have a socket (V7 or C17). Only boards matching the chosen CPU's socket are selectable; incompatible cards are greyed out with an "Incompatible socket" note.
  - Memory: DDR5 kits (16/32/64GB).
  - GPUs: fictional brands with a wattage.
  - Coolers: must handle the CPU's wattage.
  - PSUs: wattage must exceed total power use plus 20%, otherwise show a warning.
  - Cases: ATX / mATX.
  - Storage: NVMe 1/2/4TB.
- Selecting a part auto-advances to the next slot.

**Right column: 3D preview + summary (~280px, sticky)**
- A tall preview panel (~360px) holding a 3D PC case (react-three-fiber).
  - Parts appear inside the case as they are chosen (simple boxes/meshes are fine: CPU block, GPU slab, RAM sticks…).
  - Vertical icon buttons at the right edge: **+** (zoom in), **−** (zoom out), **↺** (reset view). The scene can be orbit-dragged.
- **"Open up" slider:** label on the left, with a track whose knob is accent blue. It drives an exploded view: the side panel slides off and parts separate as the value increases.
- Summary card:
  - ⚡ **Power use** … `0 W`
  - **Parts** … `₹0`
  - **Price** … **`₹0`** (large, accent blue)
  - Small grey helper text: `Choose a part for every slot.`
  - **"🛒 Add PC to Cart"**: a full-width pill button. It is disabled (grey #8f939b) until all 8 slots are filled, then it turns black.
  - **"Start again"**: a small grey text link that clears the build.
- The build is persisted in localStorage.

---

## 7. OFFERS `/offers` [SEEN] (light)
- A centered header:
  - **"Deals & Promotions"** (bold, ~40px)
  - Grey sub: *Unlock promotional codes and store discounts on premium electronics.*
- A centered row of offer cards (2–3 per row, ~300px wide). Each card is white, radius 16px, with a soft shadow and 20px padding:
  - A small pill tag with a 🏷 tag icon and the text **"Special Offer"** (accent blue text on an accent-soft background, 11px).
  - Title (18px, semibold)
  - Description (13px, grey)
  - `Minimum Order: ₹X` (12px, grey)
  - A bottom row with the **code** in mono on the left and a small **accent-blue "⧉ Copy Code" button** on the right. Clicking copies to the clipboard; the button turns into "✓ Copied" for 2s and a toast appears.
- Offers seen:
  1. **NEXORA Launch Special**: "Get 10% off on your first order", Minimum Order: ₹5,000, code `NEXORA10`
  2. **Flat 2000 Off**: "Get flat ₹2000 off on orders above ₹50,000", Minimum Order: ₹50,000, code `FLAT2000`
- These codes must actually work in the cart (§9).

---

## 8. NEW IN `/new` [INFERRED]
The same layout as the catalogue, pre-filtered to `isNew === true` and sorted Newest First. Headline: "New *in*".

---

## 9. CART, WISHLIST, AUTH [INFERRED]
- **Cart drawer:** slides in from the right after any Add.
  - Line items with thumbnail, name, qty stepper and remove.
  - A promo code field that validates `NEXORA10` (10% off, minimum ₹5,000) and `FLAT2000` (₹2,000 off, minimum ₹50,000), with an error message if the minimum isn't met.
  - Subtotal, discount and total, plus a "Checkout" black pill button.
- **`/cart`:** a full-page version with an order summary card.
- **`/wishlist`:** a grid of Product Cards, with an empty state.
- **`/signin` and `/signup`:** a centered card with email/password fields, a black pill submit button, and a toggle link. Mock auth stored in localStorage. The "Sign in" header button becomes an avatar initial once signed in.
- **`/profile`, `/orders`, `/about`, `/contact`, `/faq`:** simple pages in the same style so no footer link is dead. The FAQ is an accordion.

---

## 10. Motion & quality checklist
- Lenis smooth scroll everywhere. Page transitions fade up 16px.
- Headlines reveal with a line mask (overflow-hidden, translateY 100% → 0, stagger 0.08s).
- Respect `prefers-reduced-motion`: no ring auto-rotate, no word scrub (show black text), and the spotlight becomes a normal horizontal scroll-snap row.
- Format all prices with `new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})`.
- Accessibility: keyboard-operable ring, tabs, filters and builder; visible focus rings; alt text on every image; `aria-live` for the cart count.
- Performance: lazy-load the Three.js scenes, use `next/image` with sizes, and aim for Lighthouse 90+.
- Responsive at 375 / 768 / 1280 / 1536px.

## 11. Build order
1. Tokens, fonts, layout, header, announcement bar, footer, custom cursor
2. Data files (products, PC parts, offers, testimonials)
3. Home sections 3.1 → 3.7
4. Catalogue, then product detail
5. PC Builder
6. Offers, cart/promo logic, wishlist, auth stubs
7. Responsive + reduced-motion + performance pass. Screenshot each page and compare against this spec.
