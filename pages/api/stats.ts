// import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    const orders = await prisma.order.count();
    const open = await prisma.order.count({ where: { status: "OPEN" } });
    const paid = await prisma.order.count({ where: { status: "PAID" } });

    const sum = await prisma.order.aggregate({
      _sum: { total: true },
      where: { status: "PAID" },
    });

    const revenue = sum._sum.total ?? prisma.order.aggregate({ _sum: { total: true }, where: { status: "PAID" } });

    res.status(200).json({ orders, open, paid, revenue });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
