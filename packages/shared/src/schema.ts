import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const kategori = sqliteTable("kategori", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull().unique(),
});

export const lokasi = sqliteTable("lokasi", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull().unique(),
});

export const barang = sqliteTable("barang", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kode: text("kode").notNull().unique(),
  nama: text("nama").notNull(),
  merek: text("merek"),
  serialNumber: text("serial_number"),
  kategoriId: integer("kategori_id").references(() => kategori.id),
  lokasiId: integer("lokasi_id").references(() => lokasi.id),
  satuan: text("satuan").notNull().default("unit"),
  stok: integer("stok").notNull().default(0),
  stokMinimum: integer("stok_minimum").notNull().default(0),
  kondisi: text("kondisi").notNull().default("baik"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const transaksi = sqliteTable("transaksi", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  barangId: integer("barang_id").notNull().references(() => barang.id),
  jenis: text("jenis").notNull(), // masuk | keluar
  jumlah: integer("jumlah").notNull(),
  pihak: text("pihak"), // pemasok (masuk) atau penerima (keluar)
  keterangan: text("keterangan"),
  tanggal: text("tanggal").notNull(),
});
