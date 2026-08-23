import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { processProductSpecifications } from "./src/server/productProcessor";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// API Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Industrial Product Intelligence Engine" });
});

// Process Product Spec Endpoint
app.post("/api/process-product", async (req, res) => {
  const { source1, source2 } = req.body;

  if (!source1 || typeof source1 !== "string" || !source1.trim()) {
    return res.status(400).json({
      error: "Source 1 (Spec Sheet text) is required.",
    });
  }

  try {
    const result = await processProductSpecifications(source1, source2);
    return res.json(result);
  } catch (err: any) {
    console.error("Error processing specifications in Express server:", err);
    return res.status(500).json({
      error: err?.message || "Internal server error while processing specifications.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Industrial Product Intelligence Engine server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
