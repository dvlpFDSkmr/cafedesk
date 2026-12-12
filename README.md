# ☕ CafeDesk

A small **café order desk** with a real backend. Staff manage the **menu**, take **orders**, apply **coupons**, track **stock**, see **sales stats**, and print **PDF receipts and sales reports**, all from one simple dashboard.

Built with **Next.js (Pages Router) + TypeScript**, **PostgreSQL + Prisma**, and **pdf-lib**. The backend is the main focus. The frontend is a few small React components.

> This is a local practice project. It runs on localhost.

---

## Features

### Menu management
- List, add, view, replace (PUT), edit (PATCH) and delete menu items
- Categories: drink, snack, dessert
- Switch an item on or off for the day (`available`)
- Stock count for every item
- Filter and search: `?category=`, `?search=`, `?maxPrice=`, `?sort=`
- Duplicate names are refused (**409**)
- Items that appear in past orders can't be deleted (**409**)
- Delete is protected by a manager key header (**401** without it)

### Orders
- Place an order with several items and a customer name
- The **server** looks up real prices and works out the bill (the client never sends a total)
- Price **snapshot** per line, so old bills never change when the menu changes
- **Stock rules:** ordering reduces stock, and ordering more than what is left is refused
- **Transactions:** if any line fails, nothing is saved and no stock changes
- **Coupons:** `CAFE10` (10% off) and `FLAT50` (Rs 50 off on Rs 200 or more)
- Pay or cancel an order (only from OPEN). Cancelling gives the stock back
- Filter by `?status=` and `?customer=`, with **pagination** (`?page=&limit=`)

### Stats
- Order counts by status, and total revenue (from PAID orders)
- Top 3 best-selling items
- Low-stock list

### PDFs (made on the server)
- **Receipt** for one order: till-roll style, dashed lines, discount line, total and a PAID stamp
- **Sales report**: header band, summary cards, striped table with coloured statuses, several pages with "Page X of Y", and a sales-by-category bar chart
- Report filters: `?status=` and `?date=YYYY-MM-DD`
- View in the browser or download with `?download=true`

### Dashboard (React)
- Stats cards, menu list with stock hints ("Only 3 left", "Out of stock")
- Add-item form and place-order form that show the backend's error messages
- Orders list with Mark paid, Previous / Next buttons and a Receipt link
- Download Sales Report button with an optional date picker

---

## API routes

| Method | Route | What it does |
|---|---|---|
| GET | `/api/health` | Server check |
| GET | `/api/hours` | Server time and whether the café is open |
| GET | `/api/menu` | List the menu (filters, search, sort) |
| POST | `/api/menu` | Add an item (201 / 400 / 409) |
| GET | `/api/menu/[id]` | One item (400 / 404) |
| PUT | `/api/menu/[id]` | Replace an item |
| PATCH | `/api/menu/[id]` | Change some fields |
| DELETE | `/api/menu/[id]` | Delete an item (needs `x-cafe-key`) |
| GET | `/api/orders` | List orders (filters, pages) |
| POST | `/api/orders` | Place an order (stock, coupon, transaction) |
| GET | `/api/orders/[id]` | One order with its lines |
| PATCH | `/api/orders/[id]` | Mark PAID or CANCELLED |
| GET | `/api/orders/[id]/receipt` | Receipt PDF |
| GET | `/api/stats` | Dashboard numbers |
| GET | `/api/report` | Sales report PDF |

---

## Tech stack

| Part | Tool |
|---|---|
| Framework | Next.js (Pages Router) |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 6 |
| PDF | pdf-lib |
| Frontend | React, plain CSS |

---

## Database

Three tables:

- **MenuItem**: name (unique), price, category, available, stock
- **Order**: customer, status (OPEN / PAID / CANCELLED), subtotal, discount, total, couponCode
- **OrderItem**: one line of an order (name and price copied at order time, qty)

---

## Project structure

```text
cafedesk/
├── components/        StatsCard, MenuRow, MenuList, MenuForm, OrderForm
├── lib/               prisma.ts, pdfKit.ts
├── pages/
│   ├── index.tsx      the dashboard
│   └── api/           menu, orders, stats, report, ...
├── prisma/            schema.prisma and migrations
├── styles/globals.css
└── types/             JSON shapes used by the frontend
```

---

## Getting started

You need Node.js 20+ and PostgreSQL running locally.

```bash
npm install
# create a database called cafedesk, then put its address in .env
# DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/cafedesk"
npx prisma migrate dev
npm run dev
```

Open http://localhost:3000. Use `npx prisma studio` to look inside the database.

---

## Known limitations (on purpose)

- The manager key (`manager123`) and the two coupon codes are written in the code. Real apps use logins and a coupon table.
- Receipts use plain letters, so the ₹ symbol and emojis are not supported. Prices show as `Rs`.
- Local practice setup: no login, no hosting, no backups.
