import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = Number(req.query.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Id must be a number" });
  }

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  if (req.method === "GET") {
    return res.status(200).json({ order });
  }

  // PATCH body: { "status": "PAID" } or { "status": "CANCELLED" }
  if (req.method === "PATCH") {
    const body = req.body || {};
    const status = body.status;

    if (status !== "PAID" && status !== "CANCELLED") {
      return res.status(400).json({ error: "status must be PAID or CANCELLED" });
    }
    if (order.status !== "OPEN") {
      return res.status(400).json({ error: `Order is already ${order.status}` });
    }

    // everything inside runs as one transaction: all of it is saved, or none of it
    const updated = await prisma.$transaction(async (tx) => {
      // step 1: change the order status
      const changedOrder = await tx.order.update({ where: { id }, data: { status } });

      // step 2: if cancelled, give the stock back, one item line at a time
      if (status === "CANCELLED") {
        for (const line of order.items) {
          await tx.menuItem.update({
            where: { id: line.menuItemId },
            data: { stock: { increment: line.qty } },
          });
        }
      }

      return changedOrder;
    });

    return res.status(200).json({ order: updated });
  }

  return res.status(405).json({ error: "Method not allowed" });
}