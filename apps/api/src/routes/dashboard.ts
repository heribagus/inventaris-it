import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { desc, eq, lte, sql } from "drizzle-orm";
import { barang, transaksi } from "@inventaris/shared";
import type { Env } from "../types";

export const dashboardRoute = new Hono<{ Bindings: Env }>();

dashboardRoute.get("/", async (c) => {
  const db = drizzle(c.env.DB);

  const [total] = await db
    .select({
      jenisBarang: sql<number>`count(*)`,
      totalStok: sql<number>`coalesce(sum(${barang.stok}), 0)`,
    })
    .from(barang);

  const menipis = await db
    .select({ id: barang.id, kode: barang.kode, nama: barang.nama, stok: barang.stok, stokMinimum: barang.stokMinimum })
    .from(barang)
    .where(lte(barang.stok, barang.stokMinimum));

  const terbaru = await db
    .select({
      id: transaksi.id,
      tanggal: transaksi.tanggal,
      jenis: transaksi.jenis,
      jumlah: transaksi.jumlah,
      namaBarang: barang.nama,
    })
    .from(transaksi)
    .innerJoin(barang, eq(transaksi.barangId, barang.id))
    .orderBy(desc(transaksi.id))
    .limit(5);

  return c.json({ ...total, stokMenipis: menipis, transaksiTerbaru: terbaru });
});
