import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const body = await req.body;
  console.log(body);

  const a = body.a;
  const b = body.b;
  const sum = a + b;
  console.log(sum);

  return res.status(201).json({ sum: sum });
}
