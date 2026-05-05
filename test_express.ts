import express from 'express';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
  });
  app.use(vite.middlewares);
  console.log("INCLUDED KEY:", process.env.GEMINI_API_KEY);
  process.exit(0);
}
startServer();
