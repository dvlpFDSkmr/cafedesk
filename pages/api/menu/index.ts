import { Prisma, Category } from "@/generated/prisma/client";
import { checkItem } from "@/lib/checkItem";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log("[menu]", req.method, req.url);

  // GET /api/menu?category=drink&search=latte
  if (req.method === "GET") {
    const { category, search } = req.query;
    const where: Prisma.MenuItemWhereInput = {};

    if (category) {
      const error = checkItem(undefined, undefined, category, undefined);
      if (error) return res.status(400).json({ error });
      where.category = category as Category;
    }
    if (search) {
      where.name = { contains: String(search), mode: "insensitive" };
    }

    const menu = await prisma.menuItem.findMany({ where, orderBy: { id: "asc" } });
    return res.status(200).json({ menu });
  }

  // POST /api/menu  body: { "name": "Tea", "price": 30, "category": "drink" }
  if (req.method === "POST") {
    const { name, price, category, stock } = req.body || {};

    if (name === undefined || price === undefined) {
      return res.status(400).json({ error: "name and price are required" });
    }
    const error = checkItem(name, price, category, stock);
    if (error) return res.status(400).json({ error });

    try {
      const item = await prisma.menuItem.create({
        data: { name: name.trim(), price, category: category ?? "drink", stock },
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