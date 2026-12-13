import type { NextApiRequest, NextApiResponse } from "next";

// Practice route: sends back everything it received. Try any method.
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log("[inspect]", req.method, req.url);

  return res.status(200).json({
    method: req.method,
    query: req.query,
    body: req.body,
    headers: req.headers,
  });
}