import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { barang, barangSchema } from "@inventaris/shared";
import type { Env } from "../index";

export const barangRoute = new Hono<{ Bindings: Env }>();

barangRoute.get("/", async (c) => {
  const db = drizzle(c.env.DB);
  return c.json(await db.select().from(barang));
});

barangRoute.post("/", async (c) => {
  const parsed = barangSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const db = drizzle(c.env.DB);
  const [row] = await db.insert(barang).values(parsed.data).returning();
  return c.json(row, 201);
});
