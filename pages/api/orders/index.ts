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

  return res.status(405).json({ error: "Method not allowed" });
}