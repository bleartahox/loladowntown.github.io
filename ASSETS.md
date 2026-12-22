# Assets

## Status: no original assets were available

The brief referred to Instagram reference screenshots and the original **KING lola.** logo. The `references/` folders were **empty**, and no logo file was supplied. As a result:

- **Every photograph on the site is a temporary, art-directed SVG illustration.** These are drawn in code from the brief's written description of the venue: the yellow doors with circular metalwork, the glowing arched bottle bar, the checkerboard floor, the mosaics and so on.
  - In demo mode each one carries a "Photo to come" tag.
  - They are not photographs of Lola. They are not AI imagery of the interior. They must be replaced with real photography before launch.
- **The logo is a temporary hand-lettered stand-in** (`src/components/brand/Logo.tsx`). It must be replaced with the original artwork. The favicon (`src/app/icon.svg`) is temporary too.
- **The colour palette follows the brief's estimates.** Refine it against real photos once they are available.

### To install the original logo

1. Put `king-lola.svg` (preferred) or a large transparent PNG in `public/brand/logo/`.
2. Set `brand.logoSrc` in `src/config/site.ts` to `/brand/logo/king-lola.svg`.
3. Replace `src/app/icon.svg` with a favicon cut from the approved mark.

Keep the mark's irregular, handwritten character and its final period. Do not redraw it as a serif wordmark.

## Required photography

Photos go in through the dashboard (they are stored in Supabase Storage), or as static files in `public/images/<folder>/` for fixed sections. Deliver JPG or WebP in sRGB. The site converts them to AVIF/WebP automatically. Do not upscale small images.

| # | Subject | Used in | Aspect | Minimum size |
|---|---|---|---|---|
| 1 | Interior by daylight: golden arch, black bar chairs, checkerboard floor (e.g. a person by the bar) | Hero, day | 4:5 portrait | 1600 × 2000 |
| 2 | The glowing bar / yellow door at night | Hero, night | 4:5 portrait | 1600 × 2000 |
| 3 | Yellow entrance with outdoor seating and plants | The Place (main), About | 4:3 | 2000 × 1500 |
| 4 | Detail: vintage red speaker & lamp, mosaics or yellow chairs | The Place (detail), About | 4:5 | 1200 × 1500 |
| 5 | Lit bottle arch, close | Lolita section, About | 3:4 | 1500 × 2000 |
| 6 | Art Nouveau mosaic | About | 1:1 | 1500 × 1500 |
| 7 | Dishes: tapas, tacos, brunch, sandwiches, salads (flash, steel, overhead) | Menu items, The Food | 4:5 or 1:1 | 1200 × 1500 |
| 8 | Cocktails: pink highball, red cocktail, citrus, mint, in sunlight | The Drinks, drink selector | 4:5 | 1200 × 1500 |
| 9 | Branded takeaway bag (e.g. on the car by the yellow door) | Lola, to go | 4:5 | 1200 × 1500 |
| 10 | 10–20 gallery scenes: interiors, friends at tables, lighting, packaging, evenings | Gallery | mixed | long edge 2000 |
| 11 | Event posters / performer photos | Events | 4:5 | 1200 × 1500 |
| 12 | Share image (optional; a branded one is generated automatically) | Open Graph | 1.91:1 | 1200 × 630 |

### Where the temporary art lives

These are in `src/components/art/`:

- `arch-day` / `arch-night`: hero and Lolita section
- `door-day` / `door-night`: The Place, About, 404
- `cocktail-*`, `food-*`: drinks and dishes
- `mosaic`, `speaker`, `takeaway`, `checker`: details
- `poster-*`: event posters

Each one is replaced automatically as soon as a real image URL exists. That happens when:

- a menu item has a photo,
- an event has a poster,
- a gallery photo is published, or
- the hero photos are set in Settings.

## Permissions to confirm before publishing

- [ ] Rights to every photo (photographer licence or the owner's own photos).
- [ ] Consent from every recognisable person: guests, staff and performers.
- [ ] Rights to reuse past Instagram artwork (e.g. the "Sax Night" poster style) and any performer names or images.
- [ ] The original logo files and permission to use them on the web.
- [ ] Mosaic artwork: confirm there is no third-party copyright that prevents photographing it for marketing.

## Folder structure

```
public/brand/{logo,illustrations,patterns}
public/images/{day,night,cocktails,food,interior,entrance,takeaway,gallery,events}
public/videos
references/{instagram,branding,typography}   ← reference material only; never served
```
