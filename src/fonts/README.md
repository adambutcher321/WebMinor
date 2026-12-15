# Site fonts

Every web font on the site is stored here and loaded with `next/font/local`.

`next/font/google` downloads from Google on each build. Google sometimes returns addresses Next cannot parse, and the deploy fails with "next/font/google queries have exactly one entry" (vercel/next.js#99114). `no-google-fonts.test.ts` fails if it is used again.

The files are Google Fonts' own Latin subsets. Letters outside basic Latin (ł, ş, Cyrillic) fall back to a system font. Most files are variable, so one file covers several weights. `Archivo-wdth` also carries the width axis; plain `Archivo` does not.

The const a font is assigned to becomes its family name on the page, so each font needs its own: `const anton = localFont(...)`, never a shared `display`. The test checks this too.

To add a font, download its Latin `.woff2`, put it here with its licence in `licenses/`, and load it with `localFont`. Serif fonts need `adjustFontFallback: 'Times New Roman'`.

All of these fonts are under the SIL Open Font License.
