import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    const menu = await prisma.menuItem.findMany({ orderBy: { id: "asc" } });
    return res.status(200).json({ menu });
  }

  return res.status(405).json({ error: "Method not allowed" });
}