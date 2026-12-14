import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Env } from "./types";
import { kategoriRoute, lokasiRoute } from "./routes/master";
import { barangRoute } from "./routes/barang";
import { transaksiRoute } from "./routes/transaksi";
import { dashboardRoute } from "./routes/dashboard";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());
app.get("/", (c) => c.json({ ok: true, app: "inventaris-it" }));

app.route("/kategori", kategoriRoute);
app.route("/lokasi", lokasiRoute);
app.route("/barang", barangRoute);
app.route("/transaksi", transaksiRoute);
app.route("/dashboard", dashboardRoute);

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Terjadi kesalahan di server" }, 500);
});

export default app;
