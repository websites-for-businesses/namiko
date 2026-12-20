# NAMIKO Japanese Name Generator

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Project Structure

```text
/
├── public/
│   ├── favicon.svg
│   ├── favicon.ico
│   ├── apple-touch-icon.png
│   ├── android-chrome-192x192.png
│   ├── android-chrome-512x512.png
│   ├── og-image.png
│   └── site.webmanifest
├── src
│   ├── assets
│   ├── components
│   ├── data
│   ├── layouts
│   ├── lib
│   ├── pages
│   ├── styles
│   └── types
├── astro.config.mjs
├── package.json
└── tailwind.config.js (via @tailwindcss/vite)
```

## Commands

All commands are run from the root of the project:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Builds the production site to `./dist/`          |
| `npm run preview`         | Previews the build locally                       |
| `npm run astro ...`       | Run CLI commands like `astro check`              |

## Branding

NAMIKO branding is applied consistently across the site:
- **Header & Footer**: NAMIKO logo (white `名` on black rounded-square) alongside the NAMIKO wordmark
- **Favicon**: SVG + ICO formats in `public/`
- **Apple touch icon**: `public/apple-touch-icon.png`
- **Android icons**: `public/android-chrome-192x192.png` and `android-chrome-512x512.png`
- **Social preview**: `public/og-image.png` for Open Graph and Twitter cards
- **Web app manifest**: `public/site.webmanifest`
