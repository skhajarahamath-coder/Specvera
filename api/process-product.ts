import { processProductSpecifications } from "../src/server/productProcessor";

export default async function handler(req: any, res: any) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }

    const { source1, source2 } = body || {};

    if (!source1 || typeof source1 !== "string" || !source1.trim()) {
      return res.status(400).json({
        error: "Source 1 (Spec Sheet text) is required.",
      });
    }

    const result = await processProductSpecifications(source1, source2);
    return res.status(200).json(result);
  } catch (err: any) {
    console.error("Vercel Serverless Function Error:", err);
    return res.status(500).json({
      error: err?.message || "Internal server error while processing specifications.",
    });
  }
}
