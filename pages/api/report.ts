import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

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
    const orders = await prisma.order.findMany({ where, orderBy: { id: "desc" }, take: 30 });

    const totalOrders = await prisma.order.count();
    const open = await prisma.order.count({ where: { status: "OPEN" } });
    const paid = await prisma.order.count({ where: { status: "PAID" } });
    const paidSum = await prisma.order.aggregate({
      _sum: { total: true },
      where: { status: "PAID" },
    });
    const revenue = paidSum._sum.total ?? 0;

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const black = rgb(0, 0, 0);

    let y = 790;

    page.drawText("CafeDesk Sales Report", { x: 50, y, size: 22, font: bold, color: black });
    y = y - 22;

    page.drawText(`Generated: ${new Date().toLocaleString()}`, { x: 50, y, size: 10, font, color: black });
    y = y - 26;

    page.drawText(`Orders: ${totalOrders}   Open: ${open}   Paid: ${paid}   Revenue: Rs ${revenue}`, {
      x: 50,
      y,
      size: 12,
      font: bold,
      color: black,
    });
    y = y - 34;

    page.drawText("ORDER", { x: 50, y, size: 11, font: bold, color: black });
    page.drawText("CUSTOMER", { x: 130, y, size: 11, font: bold, color: black });
    page.drawText("STATUS", { x: 300, y, size: 11, font: bold, color: black });
    page.drawText("TOTAL", { x: 480, y, size: 11, font: bold, color: black });

    page.drawLine({
      start: { x: 50, y: y - 8 },
      end: { x: 545, y: y - 8 },
      thickness: 1,
      color: black,
    });
    y = y - 24;

    if (orders.length === 0) {
      page.drawText("No orders yet.", { x: 50, y, size: 11, font, color: black });
    }

    for (const order of orders) {
      page.drawText(`#${order.id}`, { x: 50, y, size: 11, font, color: black });
      page.drawText(order.customer, { x: 130, y, size: 11, font, color: black });
      page.drawText(order.status, { x: 300, y, size: 11, font, color: black });
      page.drawText(`Rs ${order.total}`, { x: 480, y, size: 11, font, color: black });
      y = y - 20;
    }

    const bytes = await pdf.save();

    const disposition = req.query.download === "true" ? "attachment" : "inline";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="cafedesk-report.pdf"`);

    console.log(`[report] built report with ${orders.length} orders`);
    return res.status(200).send(Buffer.from(bytes));
  } catch (error) {
    console.error("[report] failed", error);
    return res.status(500).json({ error: "Could not build report" });
  }
}
