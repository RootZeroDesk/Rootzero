import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/* Local stand-in for the Vercel function in api/contact.js, so the contact form
   can be exercised with `npm run dev`. Real email is sent on Vercel only. */
const devContactApi = () => ({
  name: "dev-contact-api",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/api/contact", (req, res, next) => {
      if (req.method !== "POST") return next();
      let raw = "";
      req.on("data", (chunk) => { raw += chunk; });
      req.on("end", () => {
        let body = {};
        try { body = JSON.parse(raw || "{}"); } catch { body = {}; }
        console.log("[dev] contact submission:", { name: body.name, email: body.email, service: body.service });
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ ok: true }));
      });
    });
  },
});

export default defineConfig({
  plugins: [react(), devContactApi()],
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 900,
  },
});
