# Snelgraveren Product Designer for WooCommerce — Guide for Shop Owners

> How to set up templates, link them to products, and handle the designs your customers order. Technical details (database, REST API, security, build) are in the separate [developer reference](developer-reference.md).

## Table of Contents

1. [Overview](#overview)
2. [Installation](#installation)
3. [Quick Start](#quick-start)
4. [Templates](#templates)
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
14. [Cart and Orders](#cart-and-orders)
    - [In the Cart](#in-the-cart)
    - [In the Order](#in-the-order)
    - [Design Surcharges](#design-surcharges)
15. [Export System](#export-system)
    - [PDF Export](#pdf-export)
    - [PNG Export](#png-export)
    - [SVG Export (Pro)](#svg-export-pro)
    - [LightBurn Export (Pro)](#lightburn-export-pro)
    - [Auto-Export on Order Status](#auto-export-on-order-status)
    - [Production Dashboard](#production-dashboard)
    - [Managing Exports](#managing-exports)
16. [The Designs Page](#the-designs-page)
17. [Proofs and Approval (Pro)](#proofs-and-approval-pro)
18. [Plugin Settings](#plugin-settings)
19. [Troubleshooting](#troubleshooting)

---

## Overview

Snelgraveren Product Designer is a WooCommerce plugin that adds a drag-and-drop product designer to your store. Customers can personalize products with text, images, and SVG graphics within zones that you define. You set up a template once — the product, the area that may be engraved, what customers may change — and link it to a product. Customers design on the product page; you receive the order with production files ready for the laser.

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

## Installation

### Server Requirements
- PHP 8.1 or higher
- WordPress 6.4 or higher
- WooCommerce 8.0 or higher
- PHP extensions: `finfo` (for MIME detection), `gd` or `imagick` (for PNG export)
- Hosting that accepts uploads of about 10 MB per request (PHP `post_max_size` and `upload_max_filesize` of 32M is comfortable) — a saved design sends its production files along. See [Troubleshooting](#troubleshooting) if saving fails on your host.

### Installation

1. Upload the `snelgraveren-product-designer` folder to `wp-content/plugins/` (or install from WordPress.org / upload the ZIP).
2. Activate the plugin in **Plugins → Installed Plugins**.
3. The plugin automatically:
   - Creates the required database tables (13 tables).
   - Gives shop managers and administrators access to the Product Designer screens.
   - Adds a **Product Designer** menu item to the WordPress admin sidebar.

### WooCommerce order storage
The plugin works with both WooCommerce order storage modes (the classic one and High-Performance Order Storage, HPOS).

---

## Quick Start

The shortest way from installing the plugin to a product customers can design. Every step is explained in more detail further on.

1. **Create a template.** Go to **Product Designer → Templates** and click **Add New** — or, on the same page, import one of the ready-made starter templates and adapt it. Give the template a name.
2. **Set the real size.** Fill in **Real width (mm)** above the canvas: the width of the product as it will be engraved. The ruler, the minimum text size and the production files then use real millimetres. Already designed the product in LightBurn? Click **Import LightBurn** instead ([how](#importing-a-lightburn-file-pro)).

   ![Real width and the Import LightBurn button above the canvas](images/builder-width-import.png)

3. **Add a picture of the product** (optional): **Set Background** in the canvas toolbar.
4. **Mark the area that may be engraved.** Click **+ Add Boundary** in the Structure panel. Give the zone the product's shape (a rectangle, or an SVG shape), set **Behavior** to **Restrict**, and tick what customers may add there: text, image, SVG ([zones explained](#zone-configuration-in-depth)).
5. **Add an example text** (optional): click **+** on the zone and add a text, for example *Your name*. Customers replace it with their own.
6. **Publish**: set the status at the top to **Published** and click **Save**.

   ![The template builder: the canvas on the left, the Structure panel on the right](images/builder-overview.png)

7. **Link the template to a product.** Edit the product in WooCommerce, open the **Product Designer** tab under *Product data*, tick **Enable Designer**, choose the template and click **Update** ([details](#assigning-templates-to-products)).
8. **Try it** on the product page: add a text, click **Save & add to cart**, and look at the order screen after a test order.

---

## Templates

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

The template builder opens when you add or edit a template.

![The template builder](images/builder-overview.png)

It consists of:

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

The canvas is where you lay out the template. It shows:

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
- **Text** — a text with its own content, font, size and colour.
- **Image** — a raster image selected from the WordPress Media Library.
- **SVG** — a vector graphic selected from the WordPress Media Library.

**Layer properties:**
- Name (display label in the tree panel)
- Position (X, Y coordinates on the canvas)
- For text: content, font family, font size, colour, **rotation** (0–359°). Type an exact angle, or drag the round handle on the canvas: text snaps to steps of 15° (hold Shift while you start dragging to rotate freely). The text turns about its centre, and customers see it at that angle.
- For image/SVG: source URL, scaleX, scaleY, rotation angle
- Locked — the customer cannot move, resize, rotate or delete the layer. A locked **text** stays editable: the customer can still change its words, font, size and colour (it is your example, pinned in place for them to replace). A locked image or SVG cannot be touched at all.
- Visible (can be hidden from customers)

![The properties of a text layer, with the Rotation field](images/builder-text-layer.png)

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
2. Click **Import LightBurn** in the bar above the canvas (next to *Real width (mm)*) and choose your `.lbrn2` file (LightBurn's own project file — *File → Save*, not an export).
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

![The settings of a zone: name, behaviour, shape, allowed element types, default font and text angle](images/builder-zone-form.png)

Click a zone in the Structure panel to open its settings.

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
- **Text** — texts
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

The surcharge is calculated on your server when the product is in the cart, from what the design really contains and the template's pricing rules. The customer cannot change it, and a sale price of the product is respected. The cart shows the surcharge as a separate line under the product.

---

## Global Settings

These settings belong to one template: open the template and click **Settings** in the panel on the right.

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

Palettes are shared by all templates.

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

![Template settings, Fonts: font groups and individual fonts](images/builder-settings-fonts.png)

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

![The Fonts page with font groups](images/fonts-page.png)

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

- **Design Templates:** Pre-made *designs* that customers can apply as a starting point in the designer. They contain a complete design (text, images, shapes) and are linked to a specific product template. Customers see these as "starter designs" they can customize.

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

Design templates can be exported as a file (`.json`) for backup or to copy them to another site:
- Click **Export** on any design template to download its JSON file
- Click **Import JSON** and select a previously exported file to import

The file contains the design template with all its sides.

---

## Assigning Templates to Products

1. Edit a WooCommerce product.
2. Scroll to the **Product data** section.
3. Click the **Product Designer** tab.
4. Check **Enable Designer**.
5. Select a template from the **Template** dropdown (only published templates appear).
6. Choose a **Display Mode** (Embedded or Modal).
7. Save/update the product.

![The Product Designer tab in the WooCommerce product data](images/product-tab.png)

The designer now appears on the product page.

> **If you delete and re-create a template, re-link it on the product.** Deleting a template clears the product's stored template id, so the **Template** dropdown falls back to "— Select template —" even though **Enable Designer** stays ticked. With no template selected the designer does not render at all (the product page looks like a plain product). After re-creating or re-importing a template, open the product, pick the new template from the dropdown and save.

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

The [guide for customers](user-guide.md) describes the designer screen by screen. In short:

![The designer on the product page, Add tab](images/designer-add.png)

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

![The Edit tab with More options open: style, alignment, position and rotation](images/designer-edit.png)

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

Every side the customer opened is then saved, with a picture for the cart and the data for the production files.

### One Design, One Cart Line

The link from a cart line back to the product carries the design and the options it was ordered with, so the customer returns to their design with size and colour filled in. Saving it again **replaces** that cart line — it does not add a second one. A customer who wants two of the same design changes the quantity in the cart.

### Ordered Designs Do Not Change

Once an order carries a design, that design is the production record of the order. A customer can no longer change or delete it. Reopening it and saving creates a new design with its own preview and export files, so a second order never alters what the first one was made from. Shop staff (users who can manage WooCommerce) can still correct an ordered design.

### Mobile Behavior

- Designer always opens as a fullscreen modal.
- The product stays pinned at the top while the options scroll; *Close* and *Save & add to cart* stay pinned at the bottom.
- Touch-optimized: small outlined corner handles with a finger-sized (44px) touch area; the four side handles are left out.
- A *Customize Product* button stays at the bottom of the screen while the designer (or its open button) is scrolled out of sight. Developers can switch it off with the `sgpd_sticky_start_button` filter.
- Pinch-to-zoom of the page is switched off while the designer is open, so a pinch never zooms the page instead of the design.

### Caching

Designer pages and the designer's data are marked as not cacheable, so a change you save in a template is visible to customers straight away — also behind LiteSpeed Cache. You still purge the page cache after a plugin **update**.

### Translations

The plugin comes with a Dutch translation, used by the admin screens and the designer alike. Installs from wordpress.org get their translation from translate.wordpress.org instead. Names you give yourself — view names, zone names, example texts — are shown as you typed them, with one exception: the stock view names *Front*, *Back*, *Left*, *Right*, *Top*, *Bottom* and *Inside* are translated for the customer.

---

## Cart and Orders

### In the Cart

- The product picture in the cart is replaced by the design — all sides side by side.
- The cart line says *Design: Customized*, and shows the design surcharge when there is one.
- The product link in the cart reopens the design, with the chosen size and colour filled in. Saving it again **replaces** that cart line; a customer who wants two of the same design changes the quantity.
- After a design is added to the cart, the designer starts empty again, so the customer can design a second one.

### In the Order

- The design pictures replace the product picture in the order confirmation and the order e-mails.
- On the order screen in WordPress each product with a design shows its picture and the export buttons — see [Export System](#export-system).
- Once ordered, a design no longer changes ([why](#ordered-designs-do-not-change)).

### Design Surcharges

The surcharge from the template's [pricing](#pricing) is added to the product price in the cart and calculated on your server, so it always matches what the design contains.

---

## Export System

Exports are the production files of a design. Make them from the order screen, the Designs page or the Production dashboard — or let them be made automatically when an order reaches a status you choose.

The files are prepared in the customer's browser when the design is saved — only the browser has the exact fonts — and assembled on your server when you export. A design saved before an export format existed has no data for it yet: open the design via its link on the Designs page and save it once.

### PDF Export

| Feature | Detail |
|---------|--------|
| **Multi-view** | One page per view in a single PDF file |
| **Page size** | The view's **Real width (mm)**, height from the canvas aspect ratio. A view without its own width uses the width of another view of the template (front and back of one product share it), exactly as the designer does. Only when no view has a width: canvas pixels at 96 DPI |
| **Orientation** | Per page: landscape if width ≥ height, portrait otherwise |

### PNG Export

| Feature | Detail |
|---------|--------|
| **Multi-view** | A separate PNG file per side (`{order}_{side}_{product}.png`) |
| **Resolution** | Three times the screen size of the design, sharp enough for print |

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

- **Trigger status**: **Product Designer → Settings → Auto-export on order status** (default: *Completed*).
- **Format**: **Default export format** on the same page — PDF, PNG or SVG with Pro, PNG in the free version. LightBurn files are made on demand from the order screen, the Designs page or the Production dashboard.
- **Behavior**: When an order transitions to the trigger status, all order items with a design are exported automatically.

### Production Dashboard

**Product Designer → Production** lists recent orders that contain designs, filterable by order status and by the last *N* days. A design that contains photos or other raster images is marked *contains raster images* — useful for engraving-only products.

![The Production dashboard with one order](images/production.png)

Tick the orders you want and click **Download selection as ZIP**. The ZIP holds every format your licence allows for each design (PNG, and with Pro PDF, SVG and LightBurn). A format that could not be generated for a design does not stop the download: it is listed in `LEESMIJ-ontbrekend.txt` inside the ZIP.

### Managing Exports

**From the admin order view:**

Each order item with a design shows export buttons:
- Click **PNG**, **PDF**, **SVG**, **LightBurn** or **SVG + fonts** to trigger an export (all but PNG need Pro).
- The file downloads automatically when generation is complete.
- Previously generated exports of the same format (and SVG variant) are replaced.
- Every format carries the template's engraving-area outline as a reference: in LightBurn on tool layer T1 (never sent to the laser), in SVG as the group `referentie`, in PNG and PDF as a thin blue line. A template saved before 1.13.0 gets it after being opened and saved once in the template builder; until then the order screen says so.
- Font names are written as the font is really called (a Google font stored as `BebasNeue` is exported as `Bebas Neue`), so LightBurn finds the installed font. Uploaded fonts keep their own name.

**File names:**
- One file per product side: `{order}_{side}_{product}.{ext}`, e.g. `3049_voorkant_naamplaatje-hond-gepersonaliseerd.lbrn2`; the font-embedded SVG adds `_fonts`. The side is the view name (stock names such as Front/Back in the shop's language); the product name is the parent product's name, cut between words at 40 characters.
- PDF (all sides in one file): `{order}_{product}.pdf`. A download of several sides is a ZIP: `{order}_{product}-{format}.zip` (`-lbrn`, `-svg`, `-svg-fonts`, `-png`).
- Exported without an order (the Designs page): the first 8 characters of the design ID take the order number's place.
- Downloads served via the REST API with proper headers (`Content-Disposition: attachment`, `nocache_headers`, `X-Content-Type-Options: nosniff`).

---

## The Designs Page

**Product Designer → Designs** lists every saved design, newest first: preview, product, who it belongs to (a customer account, a guest session, or nobody), status (*Draft*, *Final*, *Ordered*, *Archived*) and when it was last edited. Filter by status, by proof state, or by the start of the design code.

![The Designs page: a design with the Assign field and the download links](images/designs-assign.png)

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
![A design on the Designs page after the proof was sent](images/designs-proof.png)

3. The customer receives *Your proof is ready* with a **View and approve** button. The proof page shows the design, with **View at full size**.
4. The customer either clicks **Approve and order** — the design goes into their cart and they check out as usual — or **Request a change** with a note of what they would like different.
5. You get an e-mail either way (*A customer approved their proof* / *A customer asked for a change to their proof*), and the **Proof** column shows the state: *Not sent*, *Waiting for customer*, *Change requested* (with the customer's note) or *Approved*.
6. To send a new version: open the design via its link, change it, save it, and click **Send again**. The link in the customer's first e-mail keeps working and shows the new version.

![The proof page as the customer sees it](images/proof-page.png)

**Withdraw** makes the link stop working (the customer sees that the proof is no longer valid).

Good to know:
- **Approving is not ordering.** The design only becomes *Ordered* when the customer completes the order.
- The customer needs **no account**, and a design with a proof is never removed by the guest-design cleanup.
- The three e-mails — *Proof ready* (to the customer), *Proof: approved* and *Proof: change requested* (to you; recipients default to the site's admin address) — are WooCommerce e-mails: switch them on or off and change their texts under **WooCommerce → Settings → E-mails**. With *Proof ready* switched off, **Send proof** still creates the link and shows it on the row, so you can hand it over yourself.

---

## Plugin Settings

**Product Designer → Settings** holds the settings that apply to the whole shop (template settings live in the template builder).

![The Product Designer settings page](images/settings-page.png)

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

![Design statistics and system status (example figures)](images/settings-status.png)

- **Design statistics (last 30 days)** — designs saved, designs ordered, the conversion between the two, and the products designed most.
- **System status** — the checks the plugin needs to work: PHP version (8.1 or newer), the PHP *fileinfo* extension, writable upload folders (`pf-thumbnails`, `pf-exports`, `pf-fonts`, `pf-clipart`, `pf-cache`), an SVG-to-PNG converter (`rsvg-convert` or Imagick with SVG support), all 13 database tables, and whether LiteSpeed Cache is active. A critical failure is also shown as a notice on every Product Designer screen, with a link to the details. Reload the page to run the checks again.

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
