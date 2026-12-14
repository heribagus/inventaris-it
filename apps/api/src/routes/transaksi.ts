import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { eq, desc, sql } from "drizzle-orm";
import { barang, transaksi, transaksiSchema } from "@inventaris/shared";
import type { Env } from "../types";
import { badRequest, parseId } from "../lib";

export const transaksiRoute = new Hono<{ Bindings: Env }>();

transaksiRoute.get("/", async (c) => {
  const db = drizzle(c.env.DB);
  const barangId = parseId(c.req.query("barangId") ?? "");
  const rows = await db
    .select({
      id: transaksi.id,
      tanggal: transaksi.tanggal,
      jenis: transaksi.jenis,
      jumlah: transaksi.jumlah,
      pihak: transaksi.pihak,
      keterangan: transaksi.keterangan,
      barangId: transaksi.barangId,
      kodeBarang: barang.kode,
      namaBarang: barang.nama,
    })
    .from(transaksi)
    .innerJoin(barang, eq(transaksi.barangId, barang.id))
    .where(barangId ? eq(transaksi.barangId, barangId) : undefined)
    .orderBy(desc(transaksi.id))
    .limit(200);
  return c.json(rows);
});

transaksiRoute.post("/", async (c) => {
  const parsed = transaksiSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return badRequest(c, parsed.error);
  const input = parsed.data;
  const db = drizzle(c.env.DB);

  const [item] = await db.select().from(barang).where(eq(barang.id, input.barangId));
  if (!item) return c.json({ error: "Barang tidak ditemukan" }, 404);
  if (input.jenis === "keluar" && item.stok < input.jumlah)
    return c.json({ error: `Stok tidak cukup (tersedia ${item.stok})` }, 409);

  const delta = input.jenis === "masuk" ? input.jumlah : -input.jumlah;

  // batch = dua perintah dijalankan sekaligus (atomik): tidak ada transaksi tanpa update stok
  const [trx] = await db.batch([
    db.insert(transaksi).values(input).returning(),
    db.update(barang).set({ stok: sql`${barang.stok} + ${delta}` }).where(eq(barang.id, input.barangId)),
  ]);
  return c.json(trx[0], 201);
});
