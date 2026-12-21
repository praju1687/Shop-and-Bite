# Shop & Bite

A responsive static React storefront combining online shopping and food delivery discovery.

## Features
- Product and food catalogues with category filters, search and sorting
- Product / food detail modal
- Add to bag, quantity controls, remove items and automatic totals
- Wishlist
- Frontend demo account profile
- Demo checkout and order history
- LocalStorage persistence for bag, wishlist, profile and orders
- Responsive desktop, tablet and mobile layouts

## Run locally
1. Install Node.js (LTS).
2. Extract the ZIP and open the `shop-and-bite` folder in VS Code.
3. Open a terminal in that folder and run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```
The production website is generated in `dist/`.

## Important
This is a frontend-only static demo. Account details are stored in the browser; there is no server authentication, real payment gateway, live inventory, restaurant integration or actual delivery service. Product photos are loaded from Unsplash, and Google Fonts are loaded online.
