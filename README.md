# ☕ CafeDesk

A small **café order desk** with a real backend. Staff manage the **menu**, take **orders**, keep track of **stock**, and see **sales numbers** on one simple dashboard.

Built with **Next.js (Pages Router) + TypeScript** and **PostgreSQL + Prisma**. The backend is the main focus. The frontend is a few small React components.

> This is a local practice project. It runs on localhost.

---

## Features

### Menu
- List items, add an item, and switch an item on or off (`available`)
- Categories: drink, snack, dessert
- Every item has a stock count (new items start with 20)
- Duplicate names are refused (**409**)

### Orders
- Place an order with a customer name and several items
- The **server** looks up the real prices and works out the bill (the client never sends a price or a total)
- Each order line saves the item's **name and price at that moment**, so old bills never change when the menu changes
- **Stock rules:** ordering reduces stock, and ordering more than what is left is refused
- **Transaction:** the order and the stock change are saved together, or not at all
- Mark an order **PAID** or **CANCELLED** (only from OPEN). Cancelling gives the stock back

### Reports (plain text, made on the server)
- **Receipt** for one order
- **Owner report:** money received and pending, items sold and left in stock, and orders per customer

### Dashboard (React)
- Stats cards: orders, open, paid and revenue (worked out in the browser from the orders list)
- Menu list with stock hints ("5 left", "Out of stock", "Switched off")
- Add-item form and place-order form with a total preview. Both show the backend's error messages
- Orders list with Mark paid, Cancel (asks first) and a Receipt link
- Owner Report link

### Server checks
- `/api/health` tells you the server is running
- `/api/hours` says whether the café is open (8 am to 8 pm, server time)

---

## API routes

| Method | Route | What it does |
|---|---|---|
| GET | `/api/health` | Server check |
| GET | `/api/hours` | Server time and whether the café is open |
| GET | `/api/menu` | List the menu |
| POST | `/api/menu` | Add an item (201 / 400 / 409) |
| GET | `/api/menu/[id]` | One item (400 / 404) |
| PATCH | `/api/menu/[id]` | Switch an item on or off with `{ "available": true }` |
| GET | `/api/orders` | List orders, newest first |
| POST | `/api/orders` | Place an order (400 on bad input or not enough stock) |
| GET | `/api/orders/[id]` | One order with its lines |
| PATCH | `/api/orders/[id]` | Mark `PAID` or `CANCELLED` (only from OPEN) |
| GET | `/api/orders/[id]/receipt` | Text receipt |
| GET | `/api/report` | Text owner report |

Example bodies:

```json
POST /api/menu
{ "name": "Tea", "price": 30, "category": "drink" }

POST /api/orders
{ "customer": "Meena", "items": [{ "itemId": 1, "qty": 2 }] }

PATCH /api/orders/1
{ "status": "PAID" }
```

---

## Tech stack

| Part | Tool |
|---|---|
| Framework | Next.js 16 (Pages Router) |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Frontend | React 19, plain CSS |

---

## Database

Three tables:

- **MenuItem**: name (unique), price, category, available, stock
- **Order**: customer, status (OPEN / PAID / CANCELLED), total
- **OrderItem**: one line of an order (name and price copied at order time, qty)

Prices are whole rupees (integers).

---

## Project structure

```text
cafedesk/
├── components/        MenuForm, MenuList, OrderForm, OrderList
├── lib/               prisma.ts (shared database connection), checkItem.ts (menu input checks)
├── pages/
│   ├── index.tsx      the dashboard
│   └── api/           health, hours, menu, orders, report
├── prisma/            schema.prisma and migrations
├── styles/globals.css
└── types/             shapes used by the frontend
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

- No login: anyone who can open the page can use it.
- Stock is checked before the order is saved, not inside the transaction. Two people ordering the last item at the exact same moment could both succeed. Fine for one person on localhost.
- The menu can only be switched on or off. Editing a name or price, and deleting items, are not supported.
- Receipts and the report are plain text, not PDF.
- Local practice setup: no hosting, no backups.