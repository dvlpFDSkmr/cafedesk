import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);

  page.drawText("Hello from CafeDesk", {
    x: 50,
    y: 780,
    size: 24,
    font,
    color: rgb(0, 0, 0),
  });

  const bytes = await pdf.save();

  const download = req.query.download;
  const disposition = download === "true" ? "attachment" : "inline";
  console.log("[pdf-test] mode:", disposition);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `${disposition}; filename="cafedesktest.pdf"`);
  return res.status(200).send(Buffer.from(bytes));
}