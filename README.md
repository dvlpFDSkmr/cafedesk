<div align="center">

# ☕ CafeDesk

**A small café order desk with a real backend.**<br>
Manage the menu, take orders, track stock and see the day's numbers from one screen.

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![CSS](https://img.shields.io/badge/Plain_CSS-663399?style=for-the-badge&logo=css&logoColor=white)


</div>

> A local practice project focused on backend basics: REST APIs, request and response handling, validation and database work.

---

## ✨ Features

- **Menu:** add, edit, replace and delete items; categories, stock count, sold-out switch, search and category filter (API)
- **Orders:** several items per order, total worked out on the server, stock saved in one transaction, `OPEN` → `PAID` / `CANCELLED` (cancel returns stock)
- **Reports:** dashboard cards, plain-text receipt and owner report
- **Safety:** input validation, proper status codes, manager key for delete

---

## 🛠 Tech stack

| Layer | Tool | Used for |
|---|---|---|
| Framework | Next.js 16 (Pages Router) | Pages and API routes in one project |
| UI | React 19 | Components and state |
| Language | TypeScript | Types for frontend and backend |
| Database | PostgreSQL | Menu, orders and order lines |
| ORM | Prisma 7 with `@prisma/adapter-pg` | Queries, migrations, transactions |
| Styling | Plain CSS | `styles/globals.css` |

---

## 🔁 How it works

```mermaid
flowchart LR
    A[React] -- "fetch (JSON)" --> B[Next.js API routes]
    B -- validate --> C[Prisma]
    C --> D[(PostgreSQL)]
```

---

## 🌐 API

| Route | Methods |
|---|---|
| `/api/menu` | GET (`category`, `search`), POST |
| `/api/menu/[id]` | GET, PUT, PATCH, DELETE (needs `x-cafe-key`) |
| `/api/orders` | GET (`status`), POST |
| `/api/orders/[id]` | GET, PATCH |
| `/api/orders/[id]/receipt` | GET |
| `/api/stats`, `/api/report` | GET |
| `/api/health`, `/api/hours` | GET |
| `/api/inspect` | any (practice route) |

---

## 🚀 Getting started

You need **Node.js 20.19 or newer** and **PostgreSQL** running locally.

```bash
npm install

# create a database called cafedesk, then add this to a .env file:
# DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/cafedesk"

npx prisma migrate dev     # creates the tables
npx prisma generate        # creates the Prisma client
npm run dev
```

Open <http://localhost:3000>. Run `npx prisma studio` to look inside the database.

---

## ⚠️ Known limitations

No login (only delete is protected), stock can go wrong if two orders or cancellations arrive at the same moment, and there is no pagination or testing yet.