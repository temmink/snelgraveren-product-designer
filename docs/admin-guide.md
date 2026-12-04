# Snelgraveren Product Designer for WooCommerce — Administrator Guide

> This comprehensive guide is for **shop administrators** who configure Product Designer templates, manage the design system, and handle orders with customized products.

---

## Table of Contents

1. [Overview](#overview)
2. [Installation & Requirements](#installation--requirements)
3. [Architecture Overview](#architecture-overview)
4. [Template Management](#template-management)
   - [Creating a Template](#creating-a-template)
   - [Template Status Workflow](#template-status-workflow)
   - [Duplicating Templates](#duplicating-templates)
5. [The Template Builder](#the-template-builder)
   - [Views](#views)
   - [The Canvas](#the-canvas)
   - [Zones](#zones)
   - [Layers](#layers)
   - [The Tree Panel](#the-tree-panel)
   - [Importing a LightBurn File (Pro)](#importing-a-lightburn-file-pro)
6. [Zone Configuration In-Depth](#zone-configuration-in-depth)
   - [Zone Types](#zone-types)
   - [Boundary Types](#boundary-types)
   - [Zone Behavior](#zone-behavior)
   - [Allowed Element Types](#allowed-element-types)
   - [SVG Boundaries](#svg-boundaries)
   - [Default Fonts per Zone](#default-fonts-per-zone)
   - [Text Angle per Zone](#text-angle-per-zone)
7. [Permissions](#permissions)
8. [Pricing](#pricing)
   - [Per-Element Pricing](#per-element-pricing)
   - [Tier Pricing](#tier-pricing)
   - [Surcharge Caps](#surcharge-caps)
   - [How Pricing Works at Checkout](#how-pricing-works-at-checkout)
9. [Global Settings](#global-settings)
   - [Cart Behavior](#cart-behavior)
   - [Product Color](#product-color)
   - [Colorpicker Product](#colorpicker-product)
   - [Colorpicker Elements](#colorpicker-elements)
   - [Color Palettes](#color-palettes)
   - [Font Picker](#font-picker)
   - [Custom Fonts](#custom-fonts)
   - [Font Groups](#font-groups)
   - [Clip Art Library](#clip-art-library)
   - [Image Upload Restrictions](#image-upload-restrictions)
10. [Design Templates](#design-templates)
    - [Templates vs Design Templates](#templates-vs-design-templates)
    - [Managing Design Templates](#managing-design-templates)
    - [Import & Export](#import--export)
11. [Assigning Templates to Products](#assigning-templates-to-products)
12. [Display Modes](#display-modes)
13. [The Frontend Designer](#the-frontend-designer)
    - [How Customers Use the Designer](#how-customers-use-the-designer)
    - [Example Texts](#example-texts)
    - [Saving and Adding to Cart](#saving-and-adding-to-cart)
    - [One Design, One Cart Line](#one-design-one-cart-line)
    - [Ordered Designs Do Not Change](#ordered-designs-do-not-change)
    - [Mobile Behavior](#mobile-behavior)
    - [Caching](#caching)
    - [Translations](#translations)
14. [WooCommerce Integration](#woocommerce-integration)
    - [Cart Integration](#cart-integration)
    - [Order Processing](#order-processing)
    - [Design Surcharges](#design-surcharges)
15. [The Designs Page](#the-designs-page)
16. [Proofs and Approval (Pro)](#proofs-and-approval-pro)
17. [Plugin Settings](#plugin-settings)
18. [Export System](#export-system)
    - [Pre-Rendered Export Pipeline](#pre-rendered-export-pipeline)
    - [PDF Export](#pdf-export)
    - [PNG Export](#png-export)
    - [SVG Export (Pro)](#svg-export-pro)
    - [LightBurn Export (Pro)](#lightburn-export-pro)
    - [Auto-Export on Order Status](#auto-export-on-order-status)
    - [Production Dashboard](#production-dashboard)
    - [Managing Exports](#managing-exports)
19. [Database Reference](#database-reference)
20. [REST API Reference](#rest-api-reference)
21. [Security](#security)
22. [File Storage](#file-storage)
23. [Development & Build](#development--build)
24. [Troubleshooting](#troubleshooting)

---

## Overview

Snelgraveren Product Designer is a WooCommerce plugin that adds a drag-and-drop product designer to your store. Customers can personalize products with text, images, and SVG graphics within zones that you define. The plugin handles the full lifecycle: template design, frontend customization, cart/order integration, and production-ready exports.

**Key capabilities:**
- Multi-view templates (e.g. front and back of a product)
- Zone-based design areas with boundary enforcement
- Pre-placed design layers (text, image, SVG)
- Customizable permissions per element type
- Flexible pricing (per-element or tiered)
- Color picker with palette support
- Font picker with Google Fonts and custom font upload
- Clip art library with admin-managed SVG collections
- SVG boundary shapes with optional customer-editable fill color
- Production exports: PNG, and with Pro PDF, SVG, SVG + fonts and LightBurn (`.lbrn2`), each with the product outline as a reference
- LightBurn import: turn a LightBurn project into a template (Pro)
- Proofs: send a design to a customer to approve before they order (Pro)
- Font groups: named sets of fonts you pick per template
- Full WooCommerce integration (cart thumbnails, surcharges, order meta, HPOS compatible)

---

## Installation & Requirements

### Server Requirements
- PHP 8.1 or higher
- WordPress 6.4 or higher
- WooCommerce 8.0 or higher
- PHP extensions: `finfo` (for MIME detection), `gd` or `imagick` (for PNG export)
- Composer dependency: `enshrined/svg-sanitize` (included in the plugin)
- Request-body limits: saving a design uploads its export files (a full-resolution PNG plus SVG/LightBurn variants) in one multipart request of typically 1–10 MB. Make sure PHP's `post_max_size` and `upload_max_filesize` allow that (32M is comfortable). On cPanel hosting with ModSecurity, the export files travel as file parts on purpose so they fall under `SecRequestBodyLimit` (usually 13 MB) rather than the 1 MB `SecRequestBodyNoFilesLimit` — see Troubleshooting if saves are still refused.

### Installation

1. Upload the `snelgraveren-product-designer` folder to `wp-content/plugins/` (or install from WordPress.org / upload the ZIP).
2. Activate the plugin in **Plugins → Installed Plugins**.
3. The plugin automatically:
   - Creates the required database tables (13 tables).
   - Grants the `edit_sgpd_templates` capability to shop managers and administrators.
   - Adds a **Product Designer** menu item to the WordPress admin sidebar.

### HPOS Compatibility
Product Designer declares compatibility with WooCommerce High-Performance Order Storage (HPOS). It works with both the legacy `wp_posts`-based order storage and the new `wp_wc_orders` table.

---

## Architecture Overview

Product Designer uses a **pure custom database** approach — no Custom Post Types. All data is stored in `wp_pf_*` tables for performance, schema control, and clean separation from WordPress content.

| Component | Technology |
|-----------|-----------|
| Admin Template Builder | React 18 + Zustand + Fabric.js 6.x |
| Admin Design Templates | React 18 + Zustand (separate Vite entry) |
| Admin Clipart Manager | React 18 + Zustand (separate Vite entry) |
| Frontend Designer | React 18 + Zustand + Fabric.js 6.x |
| Build System | Vite (single config, four entry points) |
| Canvas Engine | Fabric.js 6.x |
| State Management | Zustand (both admin and frontend) |
| PHP Autoloading | PSR-4 (`Snelgraveren\ProductDesigner\` namespace) |
| Database | Custom tables with InnoDB, foreign keys, prepared statements — 13 tables |
| Licensing | Freemius SDK (premium feature gates via `Plugin::has_feature()`) |
| Export Pipeline | Browser-rendered source (SVG or PNG data URL) stored per view; server assembles PDF via TCPDF and rasterizes SVG via `rsvg-convert`/Imagick when needed |

### Plugin File Structure

```
ProductDesigner/
├── productforge.php              # Main plugin file
├── includes/
│   ├── class-product-forge.php   # Core plugin class
│   ├── Admin/                    # Admin pages, product settings
│   ├── API/                      # REST API controllers
│   ├── Database/                 # Repositories, migrations, DB manager
│   ├── Export/                   # PDF, PNG, SVG exporters
│   ├── Frontend/                 # Shortcode, cart, order integration
│   ├── Pricing/                  # Price calculator, cart surcharge
│   └── Security/                 # Validators (upload, SVG, font, clipart)
├── admin/js/template-builder/    # Admin template builder React app (Vite)
├── admin/js/design-templates/    # Design templates CRUD React app (Vite)
├── admin/js/clipart/             # Clipart manager React app (Vite)
├── frontend/js/designer/         # Frontend designer React app (Vite)
├── languages/                    # Translation files (.pot, .po, .mo) — one .mo per locale serves PHP and the designer
└── dist/                         # Built assets (generated by npm run build)
```

---

## Template Management

### Creating a Template

1. Navigate to **Product Designer → Templates** in the WordPress admin.
2. Click **New Template** (or **Nieuw Toevoegen**).
3. Enter a template title.
4. The template builder opens with a blank canvas and one default view.

### Template Status Workflow

| Status | Meaning |
|--------|---------|
| **Draft** | Template is being designed. Not available to customers. |
| **Published** | Template is live. Can be assigned to products. Customers can use it. |
| **Archived** | Template is hidden but preserved. Cannot be assigned to new products. |
| **Trashed** | Marked for deletion. Can be restored or permanently deleted. |

Only **Published** templates appear in the product settings dropdown and are accessible via the public API. A product that already uses a template you later set back to Draft or Archived keeps it in the dropdown, labelled as not published, with a warning; on the product page the designer is then not shown at all (shop staff see a notice explaining why).

### Duplicating Templates

From the template list, hover over a template and click **Duplicate**. This creates a copy with all views, zones, layers, and settings — with "(Copy)" appended to the title and status set to Draft.

---

## The Template Builder

The template builder is a single-page React application that loads when you edit a template. It consists of:

- **Header bar**: Template title, status dropdown, save button.
- **View tabs**: Switch between product views (e.g. Front, Back).
- **Canvas area**: Visual editor with the product design surface.
- **Sidebar panel**: Four tabs — Structure, Permissions, Pricing, Settings.

### Views

Views represent different sides or angles of a product. A dog tag might have a Front and Back view. A coaster might have just one view.

**Managing views:**
- **Add view**: Click "+ Add View" to create a new view tab.
- **Rename view**: Double-click the view tab name to edit it.
- **Reorder views**: Drag view tabs to rearrange them.
- **Delete view**: Click the × button on a view tab. The view is marked for deletion and removed when you save.

**View settings** (configured per view in the canvas/structure panel):
- **Canvas width** and **height** (pixels) — defines the design surface dimensions.
- **Background color** — fill color behind the design.
- **Background image** — upload from the WordPress Media Library. Supports transform (scale, position).

### The Canvas

The canvas is a Fabric.js editor where you visually design the product template. It shows:

- The background image/color.
- Zone overlays (outlined areas showing where customers can place elements).
- Pre-placed layers (text, images, SVGs that you add as starting points).

**Canvas toolbar:**
- **Free Move** toggle — when enabled, bypasses all zone enforcement so you can position elements freely. Disable it to test how zone clamping will work for customers.
- **Set Background** — opens the WordPress Media Library to select a background image.
- **Undo / Redo** — 50-step history per view (also accessible via Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z).
- **Alignment buttons** — align the selected element within its zone (left, center, right, top, middle, bottom).

### Zones

Zones are the core concept of Product Designer. They define **where** customers can place design elements and **what rules** apply.

Every element a customer places must belong to a zone. Zones control:
- Which element types are allowed (text, image, SVG).
- How elements are constrained (restricted to boundaries or visually clipped).
- The visual shape of the design area (rectangle or custom SVG shape).

See [Zone Configuration In-Depth](#zone-configuration-in-depth) for full details.

### Layers

Layers are pre-placed design elements inside zones. They appear on the canvas when the customer opens the designer — for example, a default text saying "Your Name Here" or a decorative SVG element.

**Layer types:**
- **Text** — an IText element with configurable content, font, size, and color.
- **Image** — a raster image selected from the WordPress Media Library.
- **SVG** — a vector graphic selected from the WordPress Media Library.

**Layer properties:**
- Name (display label in the tree panel)
- Position (X, Y coordinates on the canvas)
- For text: content, font family, font size, fill color, **rotation** (0–359°). Type an exact angle, or drag the round handle on the canvas: text snaps to steps of 15° (hold Shift while you start dragging to rotate freely). The text turns about its centre, and customers see it at that angle.
- For image/SVG: source URL, scaleX, scaleY, rotation angle
- Locked — the customer cannot move, resize, rotate or delete the layer. A locked **text** stays editable: the customer can still change its words, font, size and colour (it is your example, pinned in place for them to replace). A locked image or SVG cannot be touched at all.
- Visible (can be hidden from customers)

### The Tree Panel

The tree panel (Structure tab) shows a hierarchical view of the current view's structure:

```
▢ Zone: Front Print Area
  ├── T Text: Your Name
  └── 🖼 Image: Logo
▢ Zone: Bottom Text Area
  └── T Text: Phone Number
```

**Features:**
- Click a zone or layer to expand and edit its properties.
- **Drag-and-drop** reordering: reorder layers within a zone, move layers between zones (validates allowed types), or reorder zones themselves.
- **Toggle visibility** (eye icon) — hide a zone or layer from the customer.
- **Toggle lock** (lock icon) — pin a zone or layer in place for the customer. A locked text layer can still be rewritten by the customer; locked artwork cannot be selected at all (see Layers above). Since 1.12.10 every layer shows an always-visible coloured status dot: **red** = locked, **amber** = locked by default (an image/SVG whose lock was never set — the customer cannot select it), **green** = open to the customer. One click on the dot switches the layer between open and locked. The amber state is the easy-to-miss one: an uploaded image or SVG layer is locked for the customer until you explicitly open it.
- **Add layer** — click the + button on a zone to add a new layer (text, image, or SVG).
- **Delete** — remove a zone or layer.
- **Add Boundary** — add a new zone to the current view.

### Importing a LightBurn File (Pro)

If you already design your products in LightBurn, you do not have to rebuild them in the template builder: import the LightBurn project and the builder turns it into layers.

1. Open the template and the view (side) the design belongs to.
2. Click **Import LightBurn** in the bar above the canvas and choose your `.lbrn2` file (LightBurn's own project file — *File → Save*, not an export).
3. The builder reads the file and shows *Imported successfully*, or *Imported with warnings* followed by what it skipped.

**What you get:**

| In LightBurn | In the template builder |
|---|---|
| Text | An editable **text layer**, in the same font when the font is available in the designer. A font that is not available becomes an outline (artwork) instead, and the warning says so. |
| Vector shapes — paths, rectangles, ellipses | **SVG layers**. A LightBurn group becomes one layer (*Group 1 (5 shapes)*), a loose shape one layer each (*Shape 1*). |
| PNG images | A **locked background layer** (*Bitmap 1*), uploaded to your Media Library. It is there to line your design up with — it is not shown to the customer as something to edit, not exported to production and not priced. Other image formats are skipped. |

The canvas takes the size of the design, and the view's **Real width (mm)** is set from the file, so the ruler, the minimum font size and the exports use the real size straight away.

**Zones after an import.** When the view has no zones yet, the import creates a zone named **Imported** that holds the layers. It has *no* element types ticked on purpose: it is a container, not the place where customers design (see [Allowed Element Types](#allowed-element-types)). To give customers a real engraving area in the product's shape:

1. Select the vector layer(s) that form the product's outline and click **Use as Boundary** in the canvas toolbar — or create a zone and choose **From layers** as its SVG source.
2. Open that zone, tick the element types customers may add, and set its behaviour to **Restrict** so their elements stay inside the shape.

Then decide per layer what the customer may change (the lock dots in the tree panel), and save the template.

> **Tip:** keep the design in LightBurn as you want it engraved — real size, real fonts. What you import is what the customer starts from, and the export goes back to LightBurn as a `.lbrn2` file with the text still editable.

---

## Zone Configuration In-Depth

### Zone Types

| Type | Purpose |
|------|---------|
| **Safe Area** | A standard design zone where customers can place elements. |
| **Upload Zone** | A zone specifically designed for image uploads, with optional SVG mask for shaped uploads. |

### Boundary Types

| Type | Description |
|------|-------------|
| **Rectangle** | A simple rectangular zone defined by x, y, width, and height. Minimum width and height of 1px. |
| **SVG Shape** | A custom shape (e.g. circle, heart, dog tag outline) loaded from an SVG file via the WordPress Media Library. The bounding box is auto-computed from the SVG path data. |

### Zone Behavior

| Behavior | Description |
|----------|-------------|
| **Restrict** | Elements are clamped to the zone boundary — they cannot be moved or scaled outside the zone. Both movement and scaling are enforced in real-time. |
| **Clip** | Elements are visually clipped at the zone boundary — parts outside the zone are hidden but the element can extend beyond. |

Both behaviors are enforced in both the admin canvas (unless Free Move is on) and the frontend designer.

> **A real engraving boundary must use Restrict, not Clip.** Clip only *masks* the overflow — the customer can still drag the text or artwork out of the shape, and it is simply cut off on screen. If you want a shaped area (dog tag, serving board, keychain) that actually holds the customer's elements inside it, set its Behavior to **Restrict**. A common mistake is to build the shape, see it clip nicely, and leave the Behavior on Clip; the element then escapes the shape on the product page.

### Allowed Element Types

Each zone specifies which element types are permitted via checkboxes:
- **Text** — IText elements
- **Image** — raster images (JPG, PNG, WEBP)
- **SVG** — vector graphics

A zone that allows only text will not accept image or SVG elements. The frontend designer hides the corresponding "Add" buttons if no zone on the current view allows that type.

> **Allowed element types is purely a customer permission (since 1.12.11).** It governs what *customers* may add to the zone — nothing more. You can place and drag your *own* template layers into any zone regardless of these ticks, so a holding or boundary zone can be left with every type unticked. Leaving them unticked matters: ticking a type on a holding zone makes that zone *claim* the customer's elements of that type, which can override your real engraving boundary. A LightBurn import creates its `Imported` holding zone with nothing ticked for exactly this reason. Rule of thumb: tick a type only on the zone you actually want customers to design in.

### SVG Boundaries

When a zone uses an SVG boundary:

| Setting | Description |
|---------|-------------|
| **SVG URL** | The SVG file from the Media Library that defines the zone shape. |
| **Scale** | A multiplier applied to the SVG's intrinsic dimensions (default: 1). |
| **Rotation** | Rotate the SVG shape 0–360 degrees. |
| **Fill Color** | The color of the SVG shape as seen on the canvas. |
| **Customer can change fill color** | When checked, a color swatch appears in the frontend Element tab under "Product Color", allowing the customer to change the zone's fill color. |

This is particularly useful for products like dog tags or keychains where the product shape itself is part of the design. The SVG zone visually represents the product and can optionally let customers pick the product color (e.g. silver, gold, black).

### Default Fonts per Zone

When a zone allows text elements, you can set a **Default Font** for that zone. When a customer adds a text element to this zone, it will use this font by default. The dropdown shows all globally allowed fonts (or all available fonts if no specific fonts are configured in Settings).

### Text Angle per Zone

Below the default font, **Text angle (°)** sets the angle (0–359) at which text the customer adds in this zone starts. Use 90 or 270 for a narrow vertical strip — for example the engraving strip along the side of a cutting board — so a new text does not start across the strip. The customer can still rotate it if the template allows rotation. Your own template text layers keep the rotation you gave them.

For such a strip, also set the zone's behaviour to **Restrict**: *Clip* only hides what falls outside the shape; it does not stop the customer dragging text off the strip.

---

## Permissions

The **Permissions** tab in the template builder controls what customers can do with each element type. These are global settings that apply to all zones within the template.

### Per-Element-Type Permissions

For **Text**, **Image**, and **SVG** independently:

| Permission | Default | Description |
|-----------|---------|-------------|
| **Resize** | On | Allow customer to resize the element using corner handles. When off, the element is shown at its original/placed size. |
| **Rotate** | On | Allow customer to rotate the element using the rotation handle. |
| **Delete** | On | Allow customer to remove the element from the canvas. |
| **Recolor** | On (text, SVG) | Allow customer to change the text color or apply a tint to SVGs. |
| **Change Font** | On (text only) | Allow customer to change the font family. |
| **Snap to Grid** | Off | When enabled, elements snap to a grid when moved. |
| **Grid Size** | 10 px | The grid cell size in pixels (only visible when snap is on). |
| **Min Scale** | 0.1 | Minimum scale factor (prevents making elements too small). |
| **Max Scale** | 10 | Maximum scale factor (prevents making elements too large). |

### Important Notes

- These permissions apply to **customer-placed** elements. Pre-placed layers that are locked cannot be moved, resized or deleted regardless of permissions; the text of a locked text layer remains editable.
- Permissions are template-wide. You cannot set different permissions for different zones (but you can control which element types are allowed per zone).
- The `max_chars` setting (maximum characters for text) is enforced in the canvas code but is not currently exposed in the permissions UI. It defaults to 0 (unlimited).

---

## Pricing

The **Pricing** tab lets you configure how design surcharges are calculated. Surcharges are added to the product's base price when a customer adds a customized product to their cart.

### Per-Element Pricing

In `per_element` mode, each element type has a flat price:

| Field | Description |
|-------|-------------|
| **Text price** | Surcharge per text element in the design. |
| **Image price** | Surcharge per uploaded image element. |
| **SVG price** | Surcharge per SVG element (including clip art). |
| **Extra layer price** | Additional surcharge field (available in the UI). |

**Example:** If text price is €1.00 and a customer adds 3 text elements, the surcharge is €3.00.

### Tier Pricing

In `tier` mode, surcharges are based on the total number of elements across all views:

| Field | Description |
|-------|-------------|
| **Min** | Minimum element count for this tier (inclusive). |
| **Max** | Maximum element count for this tier (inclusive). |
| **Surcharge** | Flat surcharge amount for this tier. |

**Example tiers:**
| Min | Max | Surcharge |
|-----|-----|-----------|
| 1 | 3 | €2.00 |
| 4 | 6 | €4.00 |
| 7 | 999 | €6.00 |

A customer with 5 elements would pay a €4.00 surcharge.

### Surcharge Caps

Both pricing modes support:

| Field | Description |
|-------|-------------|
| **Minimum surcharge** | If the calculated surcharge is greater than zero but less than this value, it is raised to the minimum. Leave at 0 to disable. |
| **Maximum cap** | The surcharge will never exceed this value. Leave blank for no cap. |

### How Pricing Works at Checkout

1. When a customized product is added to the cart, the system loads the design's canvas JSON.
2. `PriceCalculator` counts the elements by type across all views.
3. The surcharge is calculated based on the template's pricing mode.
4. The surcharge is added to the product's price via `woocommerce_before_calculate_totals`.
5. A price audit log is created in `wp_pf_price_log` for each element.
6. The surcharge is displayed in the cart as "Design surcharge: €X.XX".

**Critical:** Prices are always calculated server-side. The client never sends price values — they are derived from the canvas JSON stored on the server. This prevents price manipulation.

---

## Global Settings

The **Settings** tab contains template-wide configuration options organized into fieldsets.

### Cart Behavior

| Setting | Description |
|---------|-------------|
| **Require customization before adding to cart** | When enabled, the customer must save a design before the Add to Cart button works. An error message is shown if they try to add to cart without a design. |

This is useful for products where customization is mandatory (e.g. personalized name tags).

### Product Color

**When the colour is a WooCommerce product option** (a variable product with, say, a *Kleur* attribute), that option decides the colour: the designer shows the product in the tint of the colour the customer picked, and the colour pickers described below are hidden for that product. The tint is looked up by the option's **name** in **Product Designer → Settings → Colour names** — one shop-wide list, pre-filled with common Dutch and English names. Adjust the tints to match your material and add any colour name of yours that is missing; the Settings page lists the names in use that have no tint yet. An option without a tint leaves the preview as it is.

| Setting | Description |
|---------|-------------|
| **Solid color product** | Enable for products where all views share the same material color (e.g. a dog tag where front and back are the same metal). When enabled, changing the color on one view automatically updates all other views. This applies to SVG zone fills that have "Customer can change fill color" enabled. |

### Colorpicker Product

Controls how customers choose the product background/fill color (SVG zone fills). This is the color applied to the product surface itself (e.g. gold, silver, black for a dog tag).

| Setting | Description |
|---------|-------------|
| **Enable product color picker** | Master toggle for the product color picker. When enabled, a "Product Color" section appears in the frontend Element tab for zones with "Customer can change fill color" enabled. |
| **Color mode** | How colors are presented to the customer (see below). |

**Color modes:**

| Mode | Description |
|------|-------------|
| **All colors (full picker)** | Customer gets a full RGB/HSL color picker — any color is allowed. |
| **Use a color palette** | Customer chooses from a predefined palette. Select a palette from the dropdown. Colors are shown as swatches. |
| **Individual colors** | Admin manually adds specific hex colors. Only these exact colors are available to the customer. |

The product color palette is also used in the **Zone Configuration** fill color picker. When a product color palette is configured, the admin zone fill color field shows the same swatches instead of the full color picker.

### Colorpicker Elements

Controls how customers choose colors for text elements and SVG tint colors. This is independent from the product color picker.

| Setting | Description |
|---------|-------------|
| **Enable element color picker** | Master toggle for element colors. When disabled, customers cannot change text color or SVG tint. |
| **Color mode** | How element colors are presented to the customer (same modes as product color picker: all colors, palette, or individual). |

**Note:** Both color pickers can use different palettes or modes. For example, you might offer a limited set of product colors (gold, silver, black) but allow any color for text elements.

### Color Palettes

Palettes are reusable sets of colors that can be shared across templates.

**Managing palettes** (click "Manage Palettes" in either color picker section):
- **Create palette**: Enter a name, add colors using the color picker, click Create.
- **Edit palette**: Click a palette to expand it. Add or remove individual colors. Rename the palette.
- **Delete palette**: Remove a palette (does not affect templates already using it — they retain the colors that were resolved at save time).

Palettes are stored as a WordPress option (`pf_color_palettes`) and accessed via the REST API.

### Font Picker

Controls which fonts are available to customers.

| Setting | Description |
|---------|-------------|
| **Enable font picker** | Master toggle. When off, customers cannot change fonts. |
| **Font groups** | Groups of fonts made on the **Fonts** page (see [Font Groups](#font-groups)). Every font in a ticked group is available. |
| **Individual fonts** | Single fonts available to customers, on top of the groups. Add fonts from the dropdown; remove them by clicking ×. |

**Available font sources:**

| Source | Count | Examples |
|--------|-------|---------|
| **Web-safe fonts** | 11 | Arial, Verdana, Helvetica, Times New Roman, Georgia, Courier New, etc. |
| **Google Fonts** | 31 | Roboto, Open Sans, Lato, Montserrat, Poppins, Dancing Script, Pacifico, etc. |
| **Custom uploaded fonts** | Variable | Any .woff2, .woff, or .ttf file you upload |

Google Fonts are loaded on-demand — only the fonts the template allows are loaded for customers.

**If no fonts are selected** (the allowed list is empty), a warning is shown. If fonts_enabled is true but no fonts are configured, the font dropdown will not appear for customers.

### Custom Fonts

Upload your own font files for use in the designer.

**Uploading a custom font:**
1. In the Font Picker section, find the **Upload Custom Font** area.
2. Click **Choose File** and select a `.woff2`, `.woff`, or `.ttf` file.
3. The font family name is auto-derived from the filename (weight suffixes like "Regular", "Bold" are stripped).
4. You can edit the family name before uploading.
5. Click upload. The font appears in the **Uploaded Fonts** list and in the font dropdown.

**Multiple files per family:** You can upload separate files for regular and bold weights of the same family. Upload them one at a time — they will be grouped under the same family name.

**Custom fonts in exports:**
- **PNG and PDF**: the design is rendered in the customer's browser, with the font, when the design is saved — the font does not have to exist on the server.
- **SVG**: every letter is converted to an outline, so no font is needed to open or cut it.
- **SVG + fonts**: the fonts are embedded in the file (`@font-face`), so the text stays editable.
- **LightBurn**: the text stays editable and refers to the font by name — install the same font on the computer that runs LightBurn.

**Deleting a custom font:** Click the × button next to the font family in the Uploaded Fonts list. This deletes all files for that family and removes the font from the system.

**Reserved names:** You cannot use a family name that matches any of the 42 built-in fonts.

### Font Groups

A font group is a named set of fonts — for example *Handwriting* or *Display* — that you pick per template instead of ticking the same fonts on every template.

1. Go to **Product Designer → Fonts**. Under **Font Groups**, type a name in *New group name…* and click **Create Group**.
2. Tick the fonts that belong in the group. Web-safe, Google and uploaded fonts can all be in a group.
3. In the template builder, open **Settings → Fonts** and tick the group under **Font groups**. You can still add **Individual fonts** next to it.

Customers can use every font from the ticked groups plus the individual fonts. Groups are read when the designer opens, so **adding a font to a group later makes it available in every template that uses the group** — no need to re-save the templates. Deleting a group leaves the templates' other fonts alone; deleting an uploaded font also removes it from every group.

### Clip Art Library

The clip art library lets you create collections of SVG graphics that customers can browse and add to their designs with a single click — no file upload needed.

**Enabling clip art:**

| Setting | Description |
|---------|-------------|
| **Enable clip art library** | Master toggle. When enabled, a "Clip Art" section appears in the frontend Add tab. |
| **Allow recoloring clip art** | When enabled, customers can apply a tint color to placed clip art. When disabled, clip art items cannot be recolored. |
| **Available collections** | Checkboxes to select which collections are available for this template. Unchecking all means all collections are available. |

**Managing collections** (click "Manage Collections"):

The Collection Manager is an inline panel in the Settings tab.

**Creating a collection:**
1. Enter a name in the "New collection name" field.
2. Click **Create**.

**Uploading clip art SVGs:**
1. Click the collection name to expand it.
2. Click **Upload SVGs**.
3. Select one or more `.svg` files (multiple selection supported).
4. SVGs are validated (3 MB max, MIME check, sanitized), stored with random filenames, and appear as thumbnails in the collection.

**Collection management:**
- **Rename**: Click "Rename" next to a collection, enter the new name.
- **Delete**: Click "Delete" next to a collection. A confirmation dialog appears. Deleting a collection removes all its SVG items and files from disk.
- **Delete individual item**: Click the × button on an SVG thumbnail to remove that specific item.

**How it appears to customers:**
In the frontend designer's Add tab, below the Text/Image/SVG buttons, a "Clip Art" section shows each enabled collection as a heading with a grid of clickable SVG thumbnails (48×48px). Clicking a thumbnail adds the SVG to the canvas.

**Security:** All uploaded clip art SVGs go through the same sanitization process as customer-uploaded SVGs — `<script>` tags, event handlers, external references, and other potentially dangerous content is stripped.

### Image Upload Restrictions

Control what files customers can upload.

| Setting | Default | Description |
|---------|---------|-------------|
| **Max file size (MB)** | 2 | Maximum file size for customer uploads. |
| **Min width (px)** | 0 | Minimum image width. Set to 0 to disable. |
| **Min height (px)** | 0 | Minimum image height. Set to 0 to disable. |
| **Min DPI** | 0 | Minimum dots per inch for print quality. Set to 0 to disable. |
| **Allowed types** | PNG, SVG | Checkboxes: JPG, PNG, SVG, WEBP. Only checked types are accepted. |

These restrictions are communicated to customers via error messages when an upload is rejected.

---

## Design Templates

### Templates vs Design Templates

Product Designer has two distinct concepts:

- **Templates (Sjablonen):** Define the *product structure* — canvas dimensions, zones, allowed element types, permissions, and pricing. A template says *where* customers can place elements and *what rules* apply. Templates contain no design content.

- **Design Templates:** Pre-made *designs* that customers can apply as a starting point in the designer. They contain actual Fabric.js canvas content (text, images, shapes) and are linked to a specific product template. Customers see these as "starter designs" they can customize.

**Example:** A T-Shirt template defines a print zone of 300×400px on the front. A design template "Best Dad Ever" provides a pre-made text layout that fits within that zone. The customer picks the design template, then customizes the text.

### Managing Design Templates

Navigate to **Product Designer → Design Templates** in the WordPress admin menu.

The list view shows all design templates with columns:
- **Name** — The template name shown to customers
- **Category** — Grouping label (e.g., "Mug", "T-Shirt", "Business Card")
- **Product Template** — Which product template this design is linked to (or "Any" for all)
- **Views** — Number of views (canvas pages) in the design
- **Status** — Active or Inactive
- **Actions** — Edit, Export, Delete

To create a new design template:
1. Click **Add New**
2. Fill in the name, category, select a product template (optional), and set status
3. Click **Save**

### Import & Export

Design templates can be exported as JSON files for backup or sharing between sites:
- Click **Export** on any design template to download its JSON file
- Click **Import JSON** and select a previously exported file to import

The JSON format includes the design template metadata and all view canvas data.

---

## Assigning Templates to Products

1. Edit a WooCommerce product.
2. Scroll to the **Product data** section.
3. Click the **Product Designer** tab.
4. Check **Enable Designer**.
5. Select a template from the **Template** dropdown (only published templates appear).
6. Choose a **Display Mode** (Embedded or Modal).
7. Save/update the product.

The designer will now appear on the product's frontend page.

> **If you delete and re-create a template, re-link it on the product.** Deleting a template clears the product's stored template id, so the **Template** dropdown falls back to "— Select template —" even though **Enable Designer** stays ticked. With no template selected the designer does not render at all (the product page looks like a plain product). After re-creating or re-importing a template, open the product, pick the new template from the dropdown and save.

**Product meta fields saved:**

| Meta Key | Description |
|----------|-------------|
| `_pf_designer_enabled` | `yes` or empty |
| `_pf_template_id` | ID of the assigned template |
| `_pf_display_mode` | `embedded` or `modal` |

---

## Display Modes

| Mode | Behavior |
|------|----------|
| **Embedded** | The designer renders inline on the product page, within the product description area (via the `[sgpd_designer]` shortcode or the `woocommerce_before_add_to_cart_button` hook). |
| **Modal** | A "Customize Product" button appears on the page. Clicking it opens the designer as a fullscreen overlay with focus trapping and keyboard accessibility. |

**Mobile override:** On mobile devices (screen width ≤ 768px), the designer always uses modal mode regardless of the setting.

**Shortcode:** The `[sgpd_designer]` shortcode can be placed anywhere in the product description to control exactly where the designer appears. If the shortcode is present, the hook-based render is skipped to prevent double rendering. (The old unprefixed `[productforge]` / `[productdesigner]` tags were removed in 1.7.6/1.7.7 for the wordpress.org listing; leftover instances fall through to the automatic render, so the designer still shows.)

---

## The Frontend Designer

### How Customers Use the Designer

The customer guide (`docs/user-guide.md`) describes the designer screen by screen. In short:

1. **Product options** — for a variable product the customer chooses size, colour and so on inside the designer. These are WooCommerce's own options, kept in step with the product page; options that are sold out in the chosen combination are marked and cannot be picked.
2. **Sides** — Front / Back buttons, shown only when the template has more than one view. A view the customer never opens is not part of the saved design.
3. **Add tab** (where the designer opens) — *Add text* and *Add image* (one upload button for photos and SVG; what it accepts follows the zone's allowed types and the vector-only setting). Curved and engraving text sit under *More kinds of text*.
4. **Edit tab** — the selected element: its text in a text field, font, size, colour; style, text alignment, position and — for text the customer may rotate — the exact **rotation** under *More options*.
5. **Layers tab** — a list of the customer's elements, for picking one that lies under another.

Elements are constrained by:
- Zone boundaries (restrict or clip behavior).
- Allowed types per zone.
- Permissions (resize, rotate, delete, recolor, change font, min/max scale).
- Grid snapping (if enabled).
- Maximum character limits (if configured).

A new text starts in the zone's default font (else the first allowed font), at the zone's text angle, and in the first allowed element colour, on a free spot in the first zone that accepts text. Dragging a text's rotate handle snaps to 15° steps (Shift = free rotation).

### Example Texts

A text layer you put in a template with words in it ("Voornaam", "Naam Hond") is treated as an **example** until the customer changes it:

- Clicking it selects all of it, so the first key replaces it.
- If the customer orders while an example is still on the product, the designer warns them and offers *Change it*, *Leave it out* or *Order as it is*.

This works in any language — an example is recognised by a marker on the layer, not by its wording. A text layer you leave empty shows as a dashed box the customer can fill in.

### Saving and Adding to Cart

There is one button, **Save & add to cart**, and one save path behind it. A submit of the product page's own cart form (Enter in the quantity field, another plugin's buy button) is routed through the same save.

Before saving, the designer checks:

1. every product option is chosen,
2. the chosen combination can be ordered (it reads WooCommerce's own stock verdict),
3. no example text is left unreplaced.

When a check stops the order the customer is told why and the design is kept. If WooCommerce still refuses the add-to-cart afterwards, the design is handed back instead of discarded.

Then all opened views are saved with thumbnails and export data:
- Active view: captured directly from the live canvas.
- Other views: rendered via an offscreen Fabric.js canvas.

### One Design, One Cart Line

The link from a cart line back to the product carries the design and the options it was ordered with, so the customer returns to their design with size and colour filled in. Saving it again **replaces** that cart line — it does not add a second one. A customer who wants two of the same design changes the quantity in the cart.

### Ordered Designs Do Not Change

Once an order carries a design, that design is the production record of the order. A customer can no longer change or delete it; the REST API answers `409 sgpd_design_ordered`. Reopening it and saving creates a new design with its own preview and export files, so a second order never alters what the first one was made from. Shop staff (users who can manage WooCommerce) can still correct an ordered design.

### Mobile Behavior

- Designer always opens as a fullscreen modal.
- The product stays pinned at the top while the options scroll; *Close* and *Save & add to cart* stay pinned at the bottom.
- Touch-optimized: small outlined corner handles with a finger-sized (44px) touch area; the four side handles are left out.
- A *Customize Product* button stays at the bottom of the screen while the designer (or its open button) is scrolled out of sight. Developers can switch it off with the `sgpd_sticky_start_button` filter.
- Viewport pinch-to-zoom is temporarily disabled while the designer is open (via dynamic viewport meta tag modification).

### Caching

Designer pages and the plugin's REST responses are marked as not cacheable, so a change you save in a template is visible to customers straight away — also behind LiteSpeed Cache. You still purge the page cache after a plugin **update**.

### Translations

The plugin ships its translation as one file per language (`languages/snelgraveren-product-designer-<locale>.mo`), used by the admin screens and the designer alike. Installs from wordpress.org get their translation from translate.wordpress.org instead. Names you give yourself — view names, zone names, example texts — are shown as you typed them, with one exception: the stock view names *Front*, *Back*, *Left*, *Right*, *Top*, *Bottom* and *Inside* are translated for the customer.

---

## WooCommerce Integration

### Cart Integration

When a customized product is in the cart:

| Feature | Description |
|---------|-------------|
| **Design hash** | Stored as `pf_design_hash` in cart item data via a hidden form field. |
| **Thumbnails (classic cart)** | Product thumbnail is replaced with all design view thumbnails side-by-side (max 80×80px each). |
| **Thumbnails (block cart)** | Real PNG URLs provided to the Store API (block cart cannot use data URIs). |
| **Cart item label** | "Design: Customized" appears in cart item details. |
| **Cart item permalink** | Product link with `?pf_design=HASH` plus the line's `attribute_*` options, so the customer returns to their design with size and colour pre-selected. |
| **Surcharge display** | "Design surcharge: €X.XX" shown in cart item data. |
| **Multiple customizations** | After adding a customized product to cart (via AJAX), the designer automatically resets: all user elements are removed, zone fill colors revert to admin defaults, and the design hash is cleared. The customer can immediately start a new customization of the same product and add it as a separate cart item. |
| **One line per design** | Adding a design that is already in the cart (the customer reopened it from the cart and saved again) replaces its cart line instead of adding another. |

### Order Processing

| Hook | Purpose |
|------|---------|
| **Classic checkout** | Design hash saved to order item meta via `woocommerce_checkout_create_order_line_item`. |
| **Block checkout** | Safety net via `woocommerce_store_api_checkout_update_order_meta` — matches cart items to order items by product ID. |
| **Order item thumbnail** | Design thumbnails replace product images in order confirmation and emails. |
| **Admin order view** | Design thumbnail shown at 38×38px. Export buttons (PNG, and with Pro PDF/SVG/LightBurn/SVG + fonts) appear per order item. Completed exports show ⬇ links; clicking one generates a fresh export. |
| **Order item meta display** | `_pf_design_hash` is exposed as "Design: Customized" in order details. |

### Design Surcharges

Surcharges are calculated via `CartSurcharge.php` + `PriceCalculator.php`:

1. Hooked to `woocommerce_before_calculate_totals` (priority 20).
2. For each cart item with a `pf_design_hash`:
   - Loads the design's canvas JSON from the database.
   - Counts elements by type across all views.
   - Calculates surcharge based on the template's pricing config.
   - Adds the surcharge to the product's price.
3. A re-entrancy guard prevents infinite loops.
4. Sale prices are respected (uses `$product->get_price()`).

---

## The Designs Page

**Product Designer → Designs** lists every saved design, newest first: preview, product, who it belongs to (a customer account, a guest session, or nobody), status (*Draft*, *Final*, *Ordered*, *Archived*) and when it was last edited. Filter by status, by proof state, or by the start of the design code.

| Action | What it does |
|--------|--------------|
| **Open the design** | Click the product name or thumbnail: the design opens in the designer, in a new tab. *(edit product)* opens the WooCommerce product instead. |
| **Assign to customer** | Type the customer's user ID, e-mail address or username and click **Assign**. The design moves to their account: they find it under **My account → My designs** and can add it to their cart. **Unassign** takes it back. |
| **Download: SVG / LightBurn** (Pro) | Production files of this design, also when it was never ordered. They are generated fresh on every click. If the design has no export data yet, the row says so: open it and save it once. |
| **Delete design** | Removes the design with its thumbnails and export files, after a confirmation. A design that belongs to an order cannot be deleted — the order still refers to it. |
| **Proof** (Pro) | Send the design to a customer to approve — see [Proofs and Approval](#proofs-and-approval-pro). |

**Designing for a customer.** A design you make on the product page while logged in belongs to *you*. Assign it to the customer before they can see it or add it to their cart; the customer has to be logged in to open it. Or send it as a proof, which needs no account at all. The result of each action is shown on the design's own row.

---

## Proofs and Approval (Pro)

A proof lets a customer look at a design you made for them and approve it — or ask for a change — without opening the designer.

1. Design the product on the product page and save it.
2. Go to **Product Designer → Designs** and find the design. In the **Proof** column, enter the customer's e-mail address (not needed when the design is assigned to a customer account) and click **Send proof**.
3. The customer receives *Your proof is ready* with a **View and approve** button. The proof page shows the design, with **View at full size**.
4. The customer either clicks **Approve and order** — the design goes into their cart and they check out as usual — or **Request a change** with a note of what they would like different.
5. You get an e-mail either way (*A customer approved their proof* / *A customer asked for a change to their proof*), and the **Proof** column shows the state: *Not sent*, *Waiting for customer*, *Change requested* (with the customer's note) or *Approved*.
6. To send a new version: open the design via its link, change it, save it, and click **Send again**. The link in the customer's first e-mail keeps working and shows the new version.

**Withdraw** makes the link stop working (the customer sees that the proof is no longer valid).

Good to know:
- **Approving is not ordering.** The design only becomes *Ordered* when the customer completes the order.
- The customer needs **no account**, and a design with a proof is never removed by the guest-design cleanup.
- The three e-mails — *Proof ready* (to the customer), *Proof: approved* and *Proof: change requested* (to you; recipients default to the site's admin address) — are WooCommerce e-mails: switch them on or off and change their texts under **WooCommerce → Settings → E-mails**. With *Proof ready* switched off, **Send proof** still creates the link and shows it on the row, so you can hand it over yourself.

---

## Plugin Settings

**Product Designer → Settings** holds the settings that apply to the whole shop (template settings live in the template builder).

| Setting | What it does |
|---------|--------------|
| **Guides** | Links to this guide and to the guide for customers (on GitHub, in English). |
| **Auto-export on order status** | Generate the design exports automatically when an order reaches this status. Default: *Completed*. |
| **Default export format** | The format of those automatic exports: PDF, PNG or SVG (Pro); PNG in the free version. |
| **Guest design retention (days)** | Designs of guests that were never ordered are deleted after this many days, with their thumbnails. Default 30; 0 switches the cleanup off. Ordered designs, designs of logged-in customers and designs with a proof are never deleted. |
| **Delete data on uninstall** | When on, deleting the plugin removes **all** templates, designs and exports. Leave it off unless you are removing the plugin for good: with it off, everything survives a delete and reinstall. |
| **E-mail alerts** | E-mail the site's admin address when a critical system check starts failing (checked daily). You get one e-mail per new problem, not one every day. On by default. |
| **Colour names** | The tint the designer shows for each colour option name — see [Product Color](#product-color). |

Below the settings:
- **Design statistics (last 30 days)** — designs saved, designs ordered, the conversion between the two, and the products designed most.
- **System status** — the checks the plugin needs to work: PHP version (8.1 or newer), the PHP *fileinfo* extension, writable upload folders (`pf-thumbnails`, `pf-exports`, `pf-fonts`, `pf-clipart`, `pf-cache`), an SVG-to-PNG converter (`rsvg-convert` or Imagick with SVG support), all 13 database tables, and whether LiteSpeed Cache is active. A critical failure is also shown as a notice on every Product Designer screen, with a link to the details. Reload the page to run the checks again.

---

## Export System

Exports generate production-ready files from a customer's design. They can be triggered manually from the admin order view or automatically on order status change.

### Pre-Rendered Export Pipeline

Exports use a **browser-rendered source** stored as `wp_pf_design_views.export_svg`: either raw SVG markup from `canvas.toSVG()` or a PNG data URL from an offscreen Fabric canvas at 3× multiplier. This is produced on the client at save time because only the browser has the fonts (including custom `@font-face` and Hershey engraving fonts) and the exact glyph metrics needed for pixel-accurate output. Server-side canvas rendering cannot reproduce the text layout.

Inputs are sanitized on write (`enshrined/svg-sanitize` for SVG, PNG magic-byte check for data URLs, 10 MB cap). If a design was saved before the export pipeline existed, the API returns the error *"Design has no export SVG data. Please re-save the design to generate export data."* — the customer or admin must re-save the design to regenerate it.

### PDF Export

| Feature | Detail |
|---------|--------|
| **Library** | TCPDF |
| **Source** | Pre-rendered PNG (embedded directly) or SVG (converted to PNG via `rsvg-convert` or Imagick) |
| **Multi-view** | One page per view in a single PDF file |
| **Page size** | The view's **Real width (mm)**, height from the canvas aspect ratio. A view without its own width uses the width of another view of the template (front and back of one product share it), exactly as the designer does. Only when no view has a width: canvas pixels at 96 DPI |
| **Orientation** | Per page: landscape if width ≥ height, portrait otherwise |

### PNG Export

| Feature | Detail |
|---------|--------|
| **Source** | Pre-rendered PNG (written directly) or SVG (converted via `rsvg-convert` or Imagick at 300 DPI) |
| **Multi-view** | Separate PNG file per view (`{order}_{side}_{product}.png`); `file_path` stores a comma-separated list |
| **DPI** | 300 when converting from SVG |

### SVG Export (Pro)

There are two SVG variants, made in the customer's browser when the design is saved and stored with the design:

| Variant | Button | What is in it |
|---------|--------|---------------|
| **SVG** | *SVG* | Every letter converted to an outline at its exact position and rotation. Opens and cuts the same everywhere; the text is no longer editable. Curved-text guide lines and zone overlays are left out. |
| **SVG + fonts** | *SVG + fonts* | The text stays text (curved text as text on a path) with the fonts embedded, so you can still edit it. File name ends in `_fonts`. |

Both are in real millimetres (the view's **Real width (mm)**), one file per product side; several sides download as a ZIP. A design saved before 1.11.0 has no vector data yet: open it via its link (Designs page) and save it once.

### LightBurn Export (Pro)

The **LightBurn** button produces a LightBurn project (`.lbrn2`) per product side:

- **Text stays editable** as LightBurn text in its own font, also curved text where LightBurn can bend it the same way. Install the fonts you use on the computer that runs LightBurn.
- Vector artwork (clip art, SVG uploads) comes in as shapes, at real size from the view's **Real width (mm)**.
- The product outline is on tool layer **T1**, which LightBurn never sends to the laser — use it to line the design up with the product.
- **Photos and other raster images are not included** — use the PNG or PDF export for those. Curved text whose shape LightBurn cannot reproduce is left out too. When a design contains photos or unusual curved text, compare the LightBurn file with the PNG export before you engrave.
- A design saved before 1.11.0 has no LightBurn data yet: open it via its link (Designs page) and save it once.

### Auto-Export on Order Status

The export system can automatically generate exports when an order reaches a specific status:

- **Trigger status**: **Product Designer → Settings → Auto-export on order status** (default: *Completed*; option `sgpd_export_trigger_status`).
- **Format**: **Default export format** on the same page — PDF, PNG or SVG with Pro, PNG in the free version (option `sgpd_export_default_format`). LightBurn files are made on demand from the order screen, the Designs page or the Production dashboard.
- **Behavior**: When an order transitions to the trigger status, all order items with a design are exported automatically.

### Production Dashboard

**Product Designer → Production** lists recent orders that contain designs, filterable by order status and by the last *N* days. A design that contains photos or other raster images is marked *contains raster images* — useful for engraving-only products.

Tick the orders you want and click **Download selection as ZIP**. The ZIP holds every format your licence allows for each design (PNG, and with Pro PDF, SVG and LightBurn). A format that could not be generated for a design does not stop the download: it is listed in `LEESMIJ-ontbrekend.txt` inside the ZIP.

### Managing Exports

**From the admin order view:**

Each order item with a design shows export buttons:
- Click **PNG**, **PDF**, **SVG**, **LightBurn** or **SVG + fonts** to trigger an export (all but PNG need Pro).
- The file downloads automatically when generation is complete.
- Previously generated exports of the same format (and SVG variant) are replaced.
- Every format carries the template's engraving-area outline as a reference: in LightBurn on tool layer T1 (never sent to the laser), in SVG as the group `referentie`, in PNG and PDF as a thin blue line. A template saved before 1.13.0 gets it after being opened and saved once in the template builder; until then the order screen says so.
- Font names are written as the font is really called (a Google font stored as `BebasNeue` is exported as `Bebas Neue`), so LightBurn finds the installed font. Uploaded fonts keep their own name.

**Export file storage and names (1.13.1):**
- Path: `wp-content/uploads/pf-exports/{format}/{design_hash}/` — one folder per design, so two designs in one order never overwrite each other.
- One file per product side: `{order}_{side}_{product}.{ext}`, e.g. `3049_voorkant_naamplaatje-hond-gepersonaliseerd.lbrn2`; the font-embedded SVG adds `_fonts`. The side is the view name (stock names such as Front/Back in the shop's language); the product name is the parent product's name, cut between words at 40 characters.
- PDF (all sides in one file): `{order}_{product}.pdf`. A download of several sides is a ZIP: `{order}_{product}-{format}.zip` (`-lbrn`, `-svg`, `-svg-fonts`, `-png`).
- Exported without an order (the Designs page): the first 8 characters of the design ID take the order number's place.
- Protected with `.htaccess` (deny direct access) and `index.php` (directory listing prevention).
- Downloads served via the REST API with proper headers (`Content-Disposition: attachment`, `nocache_headers`, `X-Content-Type-Options: nosniff`).

---

## Database Reference

Product Designer creates 13 tables (all using InnoDB engine):

### wp_pf_templates

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | Auto-increment |
| title | VARCHAR(255) | Template name |
| slug | VARCHAR(255) UNIQUE | URL-safe identifier |
| status | ENUM | draft, published, archived, trashed |
| global_config | LONGTEXT | JSON: permissions, pricing, all settings |
| created_at | DATETIME | Creation timestamp |
| updated_at | DATETIME | Last modified (auto-updated) |

### wp_pf_template_views

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | Auto-increment |
| template_id | BIGINT UNSIGNED FK | → templates.id (CASCADE) |
| name | VARCHAR(255) | View name (e.g. "Front") |
| sort_order | SMALLINT UNSIGNED | Display order |
| canvas_width | SMALLINT UNSIGNED | Default: 800 |
| canvas_height | SMALLINT UNSIGNED | Default: 600 |
| background_color | VARCHAR(20) | Default: '#ffffff' |
| background_url | VARCHAR(2048) | Background image URL |
| background_transform | TEXT | JSON: {scaleX, scaleY, left, top} |
| zones_config | LONGTEXT | JSON array of zone objects with nested layers |
| layers_config | LONGTEXT | Legacy flat layers (migrated on load) |
| permissions | LONGTEXT | Legacy per-view permissions |

### wp_pf_designs

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | Internal only — never exposed |
| design_hash | CHAR(32) UNIQUE | CSPRNG hex — public identifier |
| template_id | BIGINT UNSIGNED FK | → templates.id |
| product_id | BIGINT UNSIGNED | WooCommerce product ID |
| customer_id | BIGINT UNSIGNED | WordPress user ID (0 for guests) |
| session_id | VARCHAR(64) | Guest session cookie value |
| status | ENUM | draft, final, ordered, archived |
| total_price | DECIMAL(10,2) | Calculated surcharge |
| created_at | DATETIME | |
| updated_at | DATETIME | |

### wp_pf_design_views

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| design_id | BIGINT UNSIGNED FK | → designs.id (CASCADE) |
| view_id | BIGINT UNSIGNED | → template_views.id |
| canvas_json | LONGTEXT | Fabric.js JSON |
| thumbnail | VARCHAR(2048) | URL to PNG thumbnail |
| export_svg | LONGTEXT | Browser-rendered export source: either raw SVG markup (sanitized with `enshrined/svg-sanitize`) or a `data:image/png;base64,` data URL (magic-byte validated). Max 10 MB on write. Used by the export pipeline instead of server-side canvas rendering because only the client has all the loaded web fonts needed for pixel-accurate text output |

### wp_pf_exports

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| design_id | BIGINT UNSIGNED FK | → designs.id |
| order_id | BIGINT UNSIGNED | WooCommerce order ID |
| format | ENUM | pdf, png, svg |
| file_path | VARCHAR(2048) | Absolute server path. For multi-view PNG/SVG exports this is a **comma-separated list of paths** (one per view); single-file formats like PDF store a single path. All readers must `explode(',', $file_path)` before `file_exists`/`realpath`/`unlink` |
| status | ENUM | pending, processing, done, failed |
| created_at | DATETIME | |

### wp_pf_price_log

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| design_id | BIGINT UNSIGNED FK | → designs.id (CASCADE) |
| element_type | ENUM | text, image, svg |
| element_id | VARCHAR(64) | Format: `{type}_{index}` |
| price | DECIMAL(10,2) | Price for this element |
| logged_at | DATETIME | |

### wp_pf_fonts

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| family | VARCHAR(255) | Font family name |
| file_url | VARCHAR(2048) | URL to uploaded file |
| format | VARCHAR(10) | woff2, woff, or truetype |
| created_at | DATETIME | |


### wp_pf_font_groups

Font groups (see [Font Groups](#font-groups)): `id`, `name`.

### wp_pf_font_group_members

Which fonts belong to which group, stored as **family names** (web-safe and Google fonts have no row in `wp_pf_fonts`). One row per group and family; deleting a group removes its rows.

### wp_pf_clipart_collections

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| name | VARCHAR(255) | Collection display name |
| created_at | DATETIME | |

### wp_pf_clipart

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| collection_id | BIGINT UNSIGNED FK | → collections.id (CASCADE) |
| name | VARCHAR(255) | Item display name |
| svg_url | VARCHAR(2048) | URL to stored SVG file |
| created_at | DATETIME | |

### wp_pf_design_templates

Pre-made designs that customers can apply in the frontend designer. Separate from `wp_pf_templates` (which are product templates authored by the shop owner).

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| title | VARCHAR(255) | Display name |
| slug | VARCHAR(255) UNIQUE | URL-safe identifier |
| template_id | BIGINT UNSIGNED FK | → `wp_pf_templates.id` — which product template this design is compatible with |
| status | ENUM | draft, published |
| thumbnail_url | VARCHAR(2048) | Preview image shown in the picker |
| created_at / updated_at | DATETIME | |

### wp_pf_design_template_views

Per-view Fabric.js canvas JSON for design templates.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT UNSIGNED PK | |
| design_template_id | BIGINT UNSIGNED FK | → `wp_pf_design_templates.id` (CASCADE) |
| view_id | BIGINT UNSIGNED FK | → `wp_pf_template_views.id` |
| canvas_json | LONGTEXT | Fabric.js `toJSON(['data'])` output |

---

## REST API Reference

All endpoints are under the `pf/v1` namespace. Nonce verification via `X-WP-Nonce` header is required for write operations.

### Templates

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/templates` | Admin | List templates (paginated, filterable by status) |
| POST | `/templates` | Admin | Create template |
| GET | `/templates/{id}` | Admin | Get template with views |
| PUT | `/templates/{id}` | Admin | Update template |
| DELETE | `/templates/{id}` | Admin | Trash or force-delete (`?force=true`) |
| POST | `/templates/{id}/duplicate` | Admin | Duplicate template |
| GET | `/templates/{id}/public` | Public | Get published template (sanitized, no auth required) |
| GET | `/templates/{id}/views` | Admin | List views |
| POST | `/templates/{id}/views` | Admin | Create view |
| PUT | `/templates/{id}/views/{vid}` | Admin | Update view |
| DELETE | `/templates/{id}/views/{vid}` | Admin | Delete view |

### Designs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/designs` | Nonce | Create design (sets customer_id/session_id) |
| GET | `/designs/{hash}` | Owner/Admin | Get design by hash |
| PUT | `/designs/{hash}` | Owner | Update design status |
| DELETE | `/designs/{hash}` | Owner | Delete design |
| POST | `/designs/{hash}/views` | Owner | Upsert view (canvas JSON + thumbnail + `export_svg`). SVG markup is sanitized via `enshrined/svg-sanitize`; PNG data URLs are magic-byte validated; payloads >10 MB are dropped. `export_svg` is stripped from GET responses to keep payloads small. |
| GET | `/admin/designs` | Admin | List all designs (paginated) |
| PUT | `/admin/designs/{hash}/status` | Admin | Update design status |

### Exports

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/exports/{hash}` | Admin | Trigger export (format: pdf/png/svg) |
| GET | `/exports/{id}/download` | Admin | Download export file |
| GET | `/orders/{oid}/exports` | Admin | List exports for an order |
| DELETE | `/exports/{id}` | Admin | Delete export. Multi-view paths (comma-separated `file_path`) are split and each path is validated against `pf-exports/` via `realpath()` before `unlink()`. |

### Uploads

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/uploads` | Nonce | Upload image/SVG (customer uploads) |

### Fonts

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/fonts` | Public | List custom fonts grouped by family |
| POST | `/fonts` | Admin | Upload font file |
| DELETE | `/fonts/{id}` | Admin | Delete font file |
| DELETE | `/fonts/family/{family}` | Admin | Delete all files for a family |

### Palettes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/palettes` | Admin | List all color palettes |
| POST | `/palettes` | Admin | Create palette |
| PUT | `/palettes/{id}` | Admin | Update palette |
| DELETE | `/palettes/{id}` | Admin | Delete palette |

### Clip Art

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/clipart/collections` | Public | List collections with item counts |
| POST | `/clipart/collections` | Admin | Create collection |
| GET | `/clipart/collections/{id}` | Public | Get collection with items |
| PUT | `/clipart/collections/{id}` | Admin | Rename collection |
| DELETE | `/clipart/collections/{id}` | Admin | Delete collection + items + files |
| POST | `/clipart` | Admin | Upload SVG to collection |
| DELETE | `/clipart/{id}` | Admin | Delete clip art item + file |

---

## Security

Product Designer was built as a secure replacement for Fancy Product Designer, which had critical vulnerabilities (CVE-2024-51919: arbitrary file upload/RCE, CVE-2024-51818: SQL injection). Security is a core design principle.

### SQL Injection Prevention
All database queries use `$wpdb->prepare()` with parameterized placeholders. Raw SQL interpolation is never used. All database access goes through Repository classes — `$wpdb` is never accessed directly outside `includes/Database/`.

### File Upload Security

| Check | Details |
|-------|---------|
| **MIME validation** | `finfo_file()` used for server-side MIME detection — file extensions and HTTP content-type headers are never trusted. |
| **SVG sanitization** | All SVGs (customer uploads, admin clip art) are sanitized via `enshrined/svg-sanitize`. Stripped: `<script>`, `on*` attributes, `<use>` with external refs, `<foreignObject>`, `data:` URIs. |
| **Font validation** | WOFF2/WOFF/TTF files validated via magic bytes and MIME check. |
| **Rate limiting** | Customer uploads limited to 10 per minute per session (tracked via WordPress transients). |
| **Secure filenames** | All uploaded files renamed to `bin2hex(random_bytes(8))` + extension — no user-provided filenames are used. |
| **Clip art size limit** | Clip art SVGs limited to 3 MB. |

### Design ID Security
- Designs are publicly identified by `design_hash`: 32 characters of CSPRNG hex (`bin2hex(random_bytes(16))`).
- Internal sequential IDs are never exposed in API responses.
- Design ownership is verified on every access: logged-in user must match `customer_id`, or session cookie must match `session_id`, or user must have `edit_pf_templates` capability.

### Export Security
- Download paths validated against `pf-exports/` directory via `realpath()` comparison.
- Multi-view exports store a comma-separated list in `wp_pf_exports.file_path`; delete and cleanup code must `explode(',', $path)` and validate each entry individually before `unlink()`.
- Export files served with `nocache_headers()` and `X-Content-Type-Options: nosniff`.
- Export directories protected with `.htaccess` (deny all) and `index.php` (silence).
- Client-submitted export blobs (`export_svg` on view save) are sanitized before storage: SVG markup through `enshrined/svg-sanitize`, PNG data URLs via base64 decode + PNG magic-byte check, everything else dropped. 10 MB hard cap to prevent memory exhaustion during PDF/PNG render.

### Thumbnail Validation
- PNG thumbnails validated for magic bytes (`\x89PNG\r\n\x1a\n`) before saving.
- Base64 payload capped at ~5 MB decoded.

### Capability System
- Admin endpoints require `edit_pf_templates` or `manage_woocommerce` capability.
- The `grant_template_cap` filter is registered on the main plugin class (not the Admin class) so it applies in REST API context.
- Session IDs are 32-char CSPRNG hex, stored in HttpOnly cookies with `Secure` (if HTTPS) and `SameSite=Lax`.

### Fabric.js JSON Security
- Before loading canvas JSON (from saved designs or API responses), a whitelist filter strips any object types not in the allowed set (`IText`, `Image`, `Rect`, `Path`, `Group`).
- This prevents arbitrary Fabric.js object injection.

### Server-Side Pricing
Prices are always recalculated server-side from the canvas JSON. Client-sent price values are never trusted or accepted.

---

## File Storage

| Content | Path | Protection |
|---------|------|------------|
| Customer uploads | `wp-content/uploads/productforge/YYYY/MM/` | Random filenames |
| Design thumbnails | `wp-content/uploads/pf-thumbnails/` | `.htaccess` + `index.php` |
| Export files | `wp-content/uploads/pf-exports/{format}/` | `.htaccess` (deny all) + `index.php` |
| Custom fonts | `wp-content/uploads/` (standard WP upload path) | Standard WP upload protection |
| Clip art SVGs | `wp-content/uploads/pf-clipart/` | Random filenames, path traversal guard on delete |

---

## Development & Build

### Requirements
- Node.js 18+
- npm

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR (hot module replacement) |
| `npm run build` | Production build → `dist/` directory |

### Build Output

The build produces four entry points:
- `dist/admin-template-builder.js` + `dist/admin-template-builder.css` — Admin template builder
- `dist/admin-design-templates.js` + `dist/admin-design-templates.css` — Design templates CRUD app
- `dist/admin-clipart.js` + `dist/admin-clipart.css` — Clipart manager (collections + bulk upload)
- `dist/frontend-designer.js` + `dist/frontend-designer.css` — Frontend customer designer

CSS is output both as JS-injected styles (via Vite) and as separate CSS files (via a `cp` step in the build script) for Safari compatibility.

### Local Development

Any local WordPress install with WooCommerce works: put the plugin folder in `wp-content/plugins/`, run `npm install` and `npm run build`, and activate it. Before trying a new version on a real shop, test it on a copy of that shop.

---

## Troubleshooting

### Template builder won't load
- Check the browser console for JavaScript errors.
- Ensure `npm run build` has been run (or `npm run dev` is running).
- Verify the plugin is activated and the `wp_pf_templates` table exists.

### Designer doesn't appear on the product page
- Confirm the product has **Enable Designer** checked in the Product Designer tab.
- Confirm the assigned template has **Published** status.
- Check that the `[sgpd_designer]` shortcode is not duplicated in the product description.
- If using a page builder, ensure the shortcode is rendered (not escaped).

### Saving fails with "No route was found matching the URL and request method"
That text is WordPress' own `rest_no_route` answer, and it means the save never reached the plugin. The usual cause is the hosting firewall: ModSecurity on cPanel servers refuses any request whose non-file body exceeds `SecRequestBodyNoFilesLimit` (1 MB by default), then hands WordPress a GET on the same URL, which has no route. Before 1.12.5 the designer sent the full-resolution export PNG as text inside one JSON request, so every design with a photo crossed that line while text-only designs did not ("it works sometimes").
- Update to 1.12.5 or later: the export files are sent as file parts, which fall under the much larger `SecRequestBodyLimit`.
- If the designer then reports that the design is too large for the server's limits, ask the host to raise `SecRequestBodyNoFilesLimit` / `SecRequestBodyLimit` for the site and check PHP's `post_max_size` and `upload_max_filesize` (32M is comfortable). When PHP drops an oversized request entirely, the plugin refuses the save (`sgpd_empty_view_payload`) rather than storing an empty design.
- To confirm it is the server: send a 1.1 MB JSON POST to `/wp-json/pf/v1/designs/<any-32-hex-hash>/views` with curl. A firewall limit answers `rest_no_route`; a healthy server answers `rest_forbidden` (missing nonce) or `not_found`.

### Two "Customize Product" buttons on a phone, the lower one does nothing
Fixed in 1.12.4. Products in modal display mode rendered both the server-side button and the designer's own mobile button, and only the first one was wired. Update the plugin; no configuration change is needed.

### Fonts not loading for customers
- Verify fonts are added to the **Allowed Fonts** list in template Settings.
- Check the browser console for failed font requests (CORS issues, 404s).
- For custom fonts, verify the font files exist at their URLs.

### Clip art not showing
- Verify **Enable clip art library** is checked in template Settings.
- Verify at least one collection exists with uploaded SVGs.
- Check if the collection is checked in the "Available collections" list.
- Ensure at least one zone allows SVG elements.

### Exports failing
- **"Design has no export SVG data. Please re-save the design to generate export data."** — the design was saved before the pre-rendered export pipeline was in place. Open the design in the frontend and click **Save Design** to regenerate `export_svg`.
- **PDF**: Ensure TCPDF library is available (included via Composer). Source must be a valid PNG data URL or SVG; SVG is converted to PNG via `rsvg-convert` (preferred) or Imagick.
- **PNG**: Pre-rendered PNG is written directly. If the source is SVG, Imagick or `rsvg-convert` must be available to rasterize.
- **SVG**: No external dependencies — if failing, check PHP error log.
- Verify the export directory (`wp-content/uploads/pf-exports/`) is writable.

### Design surcharge not applied
- Verify the template has pricing configured (Pricing tab, per_element or tier mode).
- Verify the design has elements (empty designs have no surcharge).
- Check that the design hash is present in the cart item data (inspect the hidden input `pf_design_hash`).

### Database tables missing
- Deactivate and reactivate the plugin to trigger migration.
- Or run: `docker compose exec wordpress wp eval "Snelgraveren\ProductDesigner\Database\DbManager::run_migrations();"`.
- Check the `sgpd_db_version` option value — it should match the latest migration number.

### SVG upload rejected
- Ensure the SVG is valid XML.
- Check file size (customer uploads: 10 MB max; clip art: 3 MB max).
- The SVG may contain disallowed elements (scripts, external references) that are being sanitized. Simplify the SVG and retry.

### Rate limit hit on uploads
- Customer uploads are limited to 10 per minute per session.
- Wait 60 seconds and try again.
- This limit applies per session, not per user — clearing cookies resets it.
