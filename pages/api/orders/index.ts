import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    const where: Prisma.OrderWhereInput = {};
    const status = req.query.status;

    if (status) {
      const upper = String(status).toUpperCase();
      const allowed = ["OPEN", "PAID", "CANCELLED"];

      if (!allowed.includes(upper)) {
        return res.status(400).json({ error: "status must be OPEN, PAID or CANCELLED" });
      }

      where.status = upper as Prisma.OrderWhereInput["status"];
    }

    try {
      const orders = await prisma.order.findMany({
        where,
        orderBy: { id: "desc" },
        include: { items: true },
      });
      return res.status(200).json({ orders });
    } catch (error) {
      console.error("[orders] read failed", error);
      return res.status(500).json({ error: "Could not read orders" });
    }
  }

  if (req.method === "POST") {
    const { customer, items } = req.body;

    // sample request body :: { "customer": "Meena", "items": [{ "itemId": 1, "qty": 2 }, { "itemId": 3, "qty": 1 }] }
    if (typeof customer !== "string" || customer.trim() === "" || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "customer / item invalid" });
    }

    const lines: { menuItemId: number; name: string; price: number; qty: number }[] = [];
    let total = 0;

    try {
      for (const wanted of items) {
        const qty = Number(wanted.qty);

        if (!Number.isInteger(qty) || qty < 1) {
          return res.status(400).json({ error: "Invalid Quantity" });
        }

        const item = await prisma.menuItem.findUnique({ where: { id: Number(wanted.itemId) } });
        if (!item) {
          return res.status(400).json({ error: `Unknown item: ${wanted.itemId}` });
        }

        if (!item.available) {
          return res.status(400).json({ error: `${item.name} is switched off today` });
        }

        // if qty > stock
        if (qty > item.stock) {
          return res.status(400).json({ error: `Only ${item.stock} ${item.name} left` });
        }

        lines.push({ menuItemId: item.id, name: item.name, price: item.price, qty });
        total += item.price * qty;
      }

      const order = await prisma.order.create({
        data: { customer: customer.trim(), total, items: { create: lines } },
        include: { items: true },
      });

      // Selling reduces the stock
      for (const line of lines) {
        // decrement is one of Prisma's native atomic number operations (alongside increment, multiply, and divide).
        await prisma.menuItem.update({ where: { id: line.menuItemId }, data: { stock: { decrement: line.qty } } });
      }

      console.log("[orders] new order", order.id, total);
      return res.status(201).json({ order });
    } catch (error) {
      console.error("[orders] create failed", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
  return res.status(405).json({ error: "Method not allowed" });
}
