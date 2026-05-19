# Color System Redesign Design

## Goal

Apply the Creeper & Co Klein Blue color guide across the whole website, remove the homepage marquee, replace the Dify menu link with a Docs entry, and publish the color guide as the first document in a sidebar-driven docs page.

## Approved Direction

The approved approach is the full-site option. Shared tokens, common components, the homepage, the menu, the contact/team surfaces, and the new docs page should all follow the color guide. The retained dotted/patterned background is not fixed blue-white; it must be restyled with the guide palette.

## Color And Type System

Use the guide palette as global semantic tokens:

- Warm Paper `#f3efe5` for page canvas.
- Paper Tone `#e9e1d2` for cards and secondary planes.
- Editorial Ink `#171512` for headings, body text, borders, and rules.
- Muted Stone `#70685c` for meta text.
- International Klein Blue `#002FA7` for primary accents.
- Klein Deep `#001E6E` for hover and pressed states.
- Butter Ochre `#c79a3a` and Dusty Blue `#4f6a8c` only as controlled secondary accents.
- Warm White `#fffaf0` for inverse text on IKB surfaces.

Use the guide's font stack globally:

- Sans: `Inter Tight`, `Helvetica Neue`, `PingFang SC`, system sans.
- Serif: `Playfair Display`, `Iowan Old Style`, `Charter`, Georgia.
- Mono: `SFMono-Regular`, `IBM Plex Mono`, UI monospace.

## Homepage

The first homepage section should occupy the first viewport and center only the hero component. The previous `LogoBar` marquee is removed from the render path. The first section and footer can keep patterned/dotted treatment, but the dots must use warm white/paper/IKB system colors rather than a hardcoded blue-white theme. Middle sections use paper, paper-tone, ink rules, and sparse IKB accents.

## Navigation And Docs

Replace the full-screen menu's Dify external link with an internal Docs link. The Docs page lives at `/docs`, uses a persistent sidebar for switching documents, and ships with the color system guide as the first document. The guide content should preserve the original guide's editorial specimen shape, while the surrounding docs shell follows the same site palette.

## Verification

Add a local verification script that checks the structural requirements:

- `LogoBar` is not imported or rendered on the homepage.
- The Dify menu link is gone and `/docs` is present.
- The docs page exists and contains the color system document.
- The global palette and font tokens are present.

Then run project build/type checks and deploy the Dockerized site on port 3000.
