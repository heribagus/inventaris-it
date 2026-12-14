import { Hono } from "hono";
import { cors } from "hono/cors";
import { barangRoute } from "./routes/barang";

export type Env = { DB: D1Database };

const app = new Hono<{ Bindings: Env }>();
app.use("*", cors());
app.get("/", (c) => c.json({ ok: true, app: "inventaris-it" }));
app.route("/barang", barangRoute);

export default app;
