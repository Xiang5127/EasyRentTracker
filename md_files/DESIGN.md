---
name: High-Contrast Serene
colors:
  surface: '#f9f9fc'
  surface-dim: '#d9dadd'
  surface-bright: '#f9f9fc'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f6'
  surface-container: '#edeef1'
  surface-container-high: '#e8e8eb'
  surface-container-highest: '#e2e2e5'
  on-surface: '#1a1c1e'
  on-surface-variant: '#444748'
  inverse-surface: '#2f3133'
  inverse-on-surface: '#f0f0f3'
  outline: '#747878'
  outline-variant: '#c4c7c7'
  surface-tint: '#5f5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1c1b1b'
  on-primary-container: '#858383'
  inverse-primary: '#c8c6c5'
  secondary: '#00687b'
  on-secondary: '#ffffff'
  secondary-container: '#61deff'
  on-secondary-container: '#006173'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1a1c1e'
  on-tertiary-container: '#838486'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474646'
  secondary-fixed: '#afecff'
  secondary-fixed-dim: '#57d6f6'
  on-secondary-fixed: '#001f27'
  on-secondary-fixed-variant: '#004e5d'
  tertiary-fixed: '#e2e2e5'
  tertiary-fixed-dim: '#c6c6c9'
  on-tertiary-fixed: '#1a1c1e'
  on-tertiary-fixed-variant: '#454749'
  background: '#f9f9fc'
  on-background: '#1a1c1e'
  surface-variant: '#e2e2e5'
typography:
  headline-xl:
    fontFamily: Epilogue
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Epilogue
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Epilogue
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  section-gap: 80px
---

## Brand & Style
The design system embodies a "High-Contrast Serene" aesthetic, balancing the airy tranquility of a light-filled environment with the sharp, authoritative weight of deep structural elements. It targets a sophisticated audience that values both clarity and bold architectural definition. 

The style merges **Minimalism** with **High-Contrast** accents. By utilizing large expanses of off-white space punctuated by "contract" zones of deep black, the UI creates a rhythmic visual pace. The emotional response is one of controlled energy—calm enough for focus, yet bold enough to signify importance and premium quality.

## Colors
This design system utilizes a stark, intentional palette to drive hierarchy. 

- **Backgrounds:** The primary canvas is `#F9F9FC`, providing a soft, cool-white foundation that reduces eye strain compared to pure white.
- **Structural Black:** `#121212` is used for primary action buttons, main section headers, and "contract" areas (cards or feature boxes). This creates immediate focal points.
- **Vibrant Accent:** `#49CBEB` is reserved exclusively for interactive states, progress indicators, and status signals. It should never be used for large surfaces, only as a "spark" against the monochrome base.
- **Typography:** Text on light backgrounds uses `#121212` for headlines and `#454749` for body. Text on dark structural components must be pure `#FFFFFF` for maximum legibility.

## Typography
The typography strategy pairings high-fashion editorial geometry with technical precision. 

- **Headlines:** Use **Epilogue**. Its geometric construction feels modern and architectural. In "contract" areas (dark backgrounds), headlines should be crisp white with slightly tighter letter spacing.
- **Body:** Use **Inter**. It provides a neutral, highly readable counterpoint to the expressive headlines. 
- **Labels & Metadata:** Use **JetBrains Mono**. The monospaced nature introduces a "technical/premium" feel, working exceptionally well for room capacities, dates, or status tags.

## Layout & Spacing
The layout follows a **Fluid Grid** model with generous outer margins to reinforce the "Serene" aspect of the brand.

- **Grid:** A 12-column grid is used for desktop. Components should often span "unconventional" widths (e.g., 5 columns or 7 columns) to create asymmetrical interest.
- **Rhythm:** An 8px linear scale governs all padding and margins. 
- **Mobile Adaptivity:** On mobile, vertical stack spacing increases to 32px between logical groups, while the horizontal margin shrinks to 16px to maximize content width.
- **Sectioning:** Use large `section-gap` values (80px+) to allow the eye to rest between high-contrast "contract" zones.

## Elevation & Depth
This design system avoids traditional soft shadows in favor of **Tonal Layers** and **Bold Outlines**.

- **Layering:** Hierarchy is achieved through color blocks rather than Z-axis height. A "High-Contrast" card is a flat `#121212` surface placed directly on the `#F9F9FC` background.
- **Outlines:** Use subtle, 1px borders (`#E1E1E6`) for secondary elements on light backgrounds.
- **Interactive Depth:** Only the primary accent color (`#49CBEB`) may utilize a glow effect (soft shadow with 0% spread and 15px blur) to indicate an "Active" or "Live" state, suggesting energy radiating from the element.

## Shapes
The shape language is **Soft (0.25rem)**. This slight rounding takes the edge off the high-contrast color palette, preventing the UI from feeling too aggressive or "brutalist." 

- **Standard Elements:** Buttons and input fields use a 4px (0.25rem) radius.
- **Structural Containers:** Large "contract" cards and feature boxes use an 8px (0.5rem) radius to feel like distinct, solid objects within the fluid layout.

## Components
- **Primary Buttons:** Solid `#121212` background with `#FFFFFF` Epilogue text. On hover, the button shifts to the accent color `#49CBEB` with black text.
- **Contract Cards (e.g., Top 3 Rooms):** Deep `#1A1C1E` backgrounds. Headlines within these cards must be White. Use JetBrains Mono for the labels (e.g., "AVAILABLE NOW") in the accent blue.
- **Input Fields:** Clear backgrounds with a 1px `#121212` border. On focus, the border thickens to 2px and changes to the accent blue.
- **Chips/Badges:** Use JetBrains Mono. Use a light grey background (`#E1E1E6`) with black text for neutral info, and a black background with accent blue text for high-priority metadata.
- **Selection Controls:** Checkboxes and Radio buttons use the accent blue for the "checked" state. The unchecked state is a simple black outline.