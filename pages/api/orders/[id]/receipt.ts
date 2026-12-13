import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = Number(req.query.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Id must be number" });
  }

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  const width = 400;
  const height = 260 + order.items.length * 20;

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([width, height]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const black = rgb(0, 0, 0);

  let y = height - 50;

  page.drawText("CafeDesk Receipt", { x: 40, y, size: 18, font: bold, color: black });
  y = y - 26;

  const info = [
    `Order #${order.id}`,
    `Customer: ${order.customer}`,
    `Status: ${order.status}`,
    `Date: ${new Date(order.createdAt).toLocaleString()}`,
  ];
  for (const text of info) {
    page.drawText(text, { x: 40, y, size: 11, font, color: black });
    y = y - 16;
  }

  y = y - 14;

  page.drawText("ITEM", { x: 40, y, size: 11, font: bold, color: black });
  page.drawText("QTY", { x: 220, y, size: 11, font: bold, color: black });
  page.drawText("PRICE", { x: 270, y, size: 11, font: bold, color: black });
  page.drawText("AMOUNT", { x: 330, y, size: 11, font: bold, color: black });
  y = y - 20;

  for (const line of order.items) {
    page.drawText(line.name, { x: 40, y, size: 11, font, color: black });
    page.drawText(String(line.qty), { x: 220, y, size: 11, font, color: black });
    page.drawText(`Rs ${line.price}`, { x: 270, y, size: 11, font, color: black });
    page.drawText(`Rs ${line.price * line.qty}`, { x: 330, y, size: 11, font, color: black });
    y = y - 20;
  }

  page.drawLine({
    start: { x: 40, y },
    end: { x: width - 40, y },
    thickness: 1,
    color: black,
  });
  y = y - 20;

  page.drawText(`TOTAL: Rs ${order.total}`, { x: 250, y, size: 14, font: bold, color: black });

  const bytes = await pdf.save();

  const disposition = req.query.download === "true" ? "attachment" : "inline";
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `${disposition}; filename="receipt-${id}.pdf"`);

  console.log(`[receipt] built receipt for order ${id}`);
  return res.status(200).send(Buffer.from(bytes));
}