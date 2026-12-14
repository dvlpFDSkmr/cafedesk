import { Prisma } from "@/generated/prisma/client";
import { checkItem } from "@/lib/checkItem";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // GET /api/menu?category=drink&search=latte
  if (req.method === "GET") {
    const menu = await prisma.menuItem.findMany({ orderBy: { id: "asc" } });
    return res.status(200).json({ menu });
  }

  // POST /api/menu  body: { "name": "Tea", "price": 30, "category": "drink" }
  if (req.method === "POST") {
    const { name, price, category } = req.body || {};

    // initial value validation if not given
    if (name === undefined || price === undefined) {
      return res.status(400).json({ error: "name and price are required" });
    }
    // 2nd validation
    const error = checkItem(name, price, category);
    if (error) return res.status(400).json({ error });

    try {
      const item = await prisma.menuItem.create({
        // def catagory drink, if not selected via dropdown
        data: { name: name.trim(), price, category: category ?? "drink" },
      });
      return res.status(201).json({ item });
    } catch (err) {
      // P2002 = this name is already in the database
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        return res.status(409).json({ error: "That name already exists" });
      }
      throw err; // Next.js answers with status 500
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
