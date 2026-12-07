# Kali Ghata – Website (IIMBx Final Project)

A student project website for **Kali Ghata**, a pure-veg sweet shop, chaat counter and family restaurant on Arya Samaj Road, Uttam Nagar, New Delhi.

> Independent student project, built with the owner's permission for academic purposes. Not the official Kali Ghata website.

## Pages
| Page | What it does |
|---|---|
| `index.html` | Home: live open/closed status, what's being served now, bestsellers, menu categories, gifting teaser, map |
| `menu.html` | All 151 dishes from the in-store menu, with category tabs, search, serving times and an Add-to-order button |
| `story.html` | About the business |
| `bulk.html` | Bulk and festive gifting enquiry form that opens WhatsApp with the enquiry filled in |
| `visit.html` | Address, hours by meal, Google Map, directions, call and WhatsApp buttons |

## Features
- **Order on WhatsApp:** add dishes to the cart, choose pickup or delivery, and the order opens in WhatsApp already written out. No backend and no payments.
- **Live hours:** works out the time in Delhi and shows whether the shop is open and what's being served right now.
- **Data-driven menu:** every dish lives in `data/menu.js`, so a price change is a one-line edit.
- **Business details in one place:** `js/config.js` holds the phone number, WhatsApp number, address and hours.
- Responsive layout for mobile, tablet and desktop; keyboard accessible.

## Tech stack
Plain HTML, CSS and JavaScript. There's no framework and no build step, and it's hosted free on GitHub Pages.

## Structure
```
index.html  menu.html  story.html  bulk.html  visit.html
css/style.css
js/config.js   business details
js/main.js     nav, live status, cart, WhatsApp ordering
js/menu.js     menu rendering, tabs, search
js/bulk.js     bulk enquiry form
data/menu.js   menu data
```

## Run locally
Open `index.html` in a browser. No server is needed.

## Photos
Food photos are openly licensed images from Wikimedia Commons (CC BY, CC BY-SA and CC0), loaded from Wikimedia's servers. They show each dish in general and were **not** taken at Kali Ghata. Full credits are on `credits.html`, and the list is in `data/photos.js`. Swap in the shop's own photos when the owner shares them.
