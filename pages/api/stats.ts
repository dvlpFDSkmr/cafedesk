import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

// we use async here as we are interacting with DB and result takes some time to process
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const orders = await prisma.order.count();
  const open = await prisma.order.count({ where: { status: "OPEN" } });
  const paid = await prisma.order.count({ where: { status: "PAID" } });
  const sum = await prisma.order.aggregate({ _sum: { total: true }, where: { status: "PAID" } });

  return res.status(200).json({ orders, open, paid, revenue: sum._sum.total ?? 0 });
}