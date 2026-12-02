# Hari Prasath P — Portfolio

Personal portfolio for **Hari Prasath P**, Full-Stack Engineer and Co-Founder of [Glide](https://glideapp.in).
Live at [hari-prasath.pages.dev](https://hari-prasath.pages.dev/).

Designed as a book: a cloth cover, cream paper pages and a 3D page turn. Scroll (mouse wheel or
trackpad), use the arrow keys, swipe, or jump from the contents page and the chapter links.
Two-page spreads on desktop, one page at a time on phones.

## Tech stack

- [Vite](https://vitejs.dev/) + React 18
- Plain CSS (`src/styles/book.css`), Cormorant Garamond + Inter from Google Fonts
- No animation or UI libraries

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # preview the production build
```

## Structure

```
src/
├─ main.jsx               # entry
├─ App.jsx                # mounts the book
├─ book/Book.jsx          # page-flip engine (wheel, keys, swipe, chapter jumps)
├─ book/pages.jsx         # page-by-page layout of the book
├─ data/content.js        # all content (kept in sync with the résumé)
├─ icons.jsx
└─ styles/book.css        # tokens, book, pages
public/
├─ hari-half.webp
└─ Hari-Prasath-Resume.pdf
```

To update content, edit **`src/data/content.js`**. To update the résumé download, replace
`public/Hari-Prasath-Resume.pdf`.
