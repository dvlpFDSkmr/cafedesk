import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method is not valid" });
  }

  // a GET request that returns every item from DB
  const menu = await prisma.menuItem.findMany({ orderBy: { id: "asc" } });

  return res.status(200).json({ menu });
}
