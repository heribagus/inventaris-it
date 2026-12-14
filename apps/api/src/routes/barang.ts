import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { eq, like, or, desc } from "drizzle-orm";
import {
  barang, kategori, lokasi, transaksi,
  barangSchema, barangUpdateSchema,
} from "@inventaris/shared";
import type { Env } from "../types";
import { badRequest, isForeignKey, isUnique, parseId } from "../lib";

export const barangRoute = new Hono<{ Bindings: Env }>();

const kolom = {
  id: barang.id,
  kode: barang.kode,
  nama: barang.nama,
  merek: barang.merek,
  serialNumber: barang.serialNumber,
  satuan: barang.satuan,
  stok: barang.stok,
  stokMinimum: barang.stokMinimum,
  kondisi: barang.kondisi,
  kategoriId: barang.kategoriId,
  lokasiId: barang.lokasiId,
  kategori: kategori.nama,
  lokasi: lokasi.nama,
};

barangRoute.get("/", async (c) => {
  const db = drizzle(c.env.DB);
  const q = c.req.query("q")?.trim();
  const rows = await db
    .select(kolom)
    .from(barang)
    .leftJoin(kategori, eq(barang.kategoriId, kategori.id))
    .leftJoin(lokasi, eq(barang.lokasiId, lokasi.id))
    .where(q ? or(like(barang.nama, `%${q}%`), like(barang.kode, `%${q}%`)) : undefined)
    .orderBy(desc(barang.id));
  return c.json(rows);
});

barangRoute.get("/:id", async (c) => {
  const id = parseId(c.req.param("id"));
  if (!id) return c.json({ error: "ID tidak valid" }, 400);
  const db = drizzle(c.env.DB);
  const [row] = await db
    .select(kolom)
    .from(barang)
    .leftJoin(kategori, eq(barang.kategoriId, kategori.id))
    .leftJoin(lokasi, eq(barang.lokasiId, lokasi.id))
    .where(eq(barang.id, id));
  return row ? c.json(row) : c.json({ error: "Tidak ditemukan" }, 404);
});

barangRoute.post("/", async (c) => {
  const parsed = barangSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return badRequest(c, parsed.error);
  const db = drizzle(c.env.DB);
  try {
    const [row] = await db.insert(barang).values(parsed.data).returning();
    // stok awal dicatat sebagai transaksi masuk supaya riwayat konsisten
    if (row.stok > 0) {
      await db.insert(transaksi).values({
        barangId: row.id,
        jenis: "masuk",
        jumlah: row.stok,
        keterangan: "Stok awal",
        tanggal: new Date().toISOString().slice(0, 10),
      });
    }
    return c.json(row, 201);
  } catch (e) {
    if (isUnique(e)) return c.json({ error: "Kode barang sudah dipakai" }, 409);
    if (isForeignKey(e)) return c.json({ error: "Kategori atau lokasi tidak ditemukan" }, 400);
    throw e;
  }
});

barangRoute.put("/:id", async (c) => {
  const id = parseId(c.req.param("id"));
  if (!id) return c.json({ error: "ID tidak valid" }, 400);
  const parsed = barangUpdateSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return badRequest(c, parsed.error);
  if (Object.keys(parsed.data).length === 0)
    return c.json({ error: "Tidak ada data yang diubah" }, 400);
  try {
    const db = drizzle(c.env.DB);
    const [row] = await db.update(barang).set(parsed.data).where(eq(barang.id, id)).returning();
    return row ? c.json(row) : c.json({ error: "Tidak ditemukan" }, 404);
  } catch (e) {
    if (isUnique(e)) return c.json({ error: "Kode barang sudah dipakai" }, 409);
    if (isForeignKey(e)) return c.json({ error: "Kategori atau lokasi tidak ditemukan" }, 400);
    throw e;
  }
});

barangRoute.delete("/:id", async (c) => {
  const id = parseId(c.req.param("id"));
  if (!id) return c.json({ error: "ID tidak valid" }, 400);
  try {
    const db = drizzle(c.env.DB);
    const [row] = await db.delete(barang).where(eq(barang.id, id)).returning();
    return row ? c.json({ ok: true }) : c.json({ error: "Tidak ditemukan" }, 404);
  } catch (e) {
    if (isForeignKey(e))
      return c.json({ error: "Barang sudah punya riwayat transaksi, tidak bisa dihapus" }, 409);
    throw e;
  }
});
