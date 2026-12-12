import type { NextApiRequest, NextApiResponse } from "next";

//  route that sends back everything it received
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    return res.status(200).json({
      method: req.method,
      query: req.query,
      body: req.body,
      headers: req.headers,
    });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
