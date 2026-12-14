import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { kategori, lokasi, kategoriSchema, lokasiSchema } from "@inventaris/shared";
import type { Env } from "../types";
import { badRequest, isForeignKey, isUnique, parseId } from "../lib";

// kategori dan lokasi bentuknya sama, jadi memakai satu pabrik route
function crud(table: typeof kategori, schema: typeof kategoriSchema) {
  const r = new Hono<{ Bindings: Env }>();

  r.get("/", async (c) => {
    const db = drizzle(c.env.DB);
    return c.json(await db.select().from(table).orderBy(table.nama));
  });

  r.post("/", async (c) => {
    const parsed = schema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return badRequest(c, parsed.error);
    try {
      const db = drizzle(c.env.DB);
      const [row] = await db.insert(table).values(parsed.data).returning();
      return c.json(row, 201);
    } catch (e) {
      if (isUnique(e)) return c.json({ error: "Nama sudah dipakai" }, 409);
      throw e;
    }
  });

  r.put("/:id", async (c) => {
    const id = parseId(c.req.param("id"));
    if (!id) return c.json({ error: "ID tidak valid" }, 400);
    const parsed = schema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return badRequest(c, parsed.error);
    try {
      const db = drizzle(c.env.DB);
      const [row] = await db.update(table).set(parsed.data).where(eq(table.id, id)).returning();
      return row ? c.json(row) : c.json({ error: "Tidak ditemukan" }, 404);
    } catch (e) {
      if (isUnique(e)) return c.json({ error: "Nama sudah dipakai" }, 409);
      throw e;
    }
  });

  r.delete("/:id", async (c) => {
    const id = parseId(c.req.param("id"));
    if (!id) return c.json({ error: "ID tidak valid" }, 400);
    try {
      const db = drizzle(c.env.DB);
      const [row] = await db.delete(table).where(eq(table.id, id)).returning();
      return row ? c.json({ ok: true }) : c.json({ error: "Tidak ditemukan" }, 404);
    } catch (e) {
      if (isForeignKey(e)) return c.json({ error: "Masih dipakai oleh barang" }, 409);
      throw e;
    }
  });

  return r;
}

export const kategoriRoute = crud(kategori, kategoriSchema);
// lokasi punya bentuk kolom yang sama dengan kategori
export const lokasiRoute = crud(lokasi as unknown as typeof kategori, lokasiSchema);
