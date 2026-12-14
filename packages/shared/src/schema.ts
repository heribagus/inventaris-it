import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

export const kategori = sqliteTable("kategori", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull(),
});

export const barang = sqliteTable("barang", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull(),
  kategoriId: integer("kategori_id").references(() => kategori.id),
  serialNumber: text("serial_number"),
  kondisi: text("kondisi").notNull().default("baik"),
  stok: integer("stok").notNull().default(0),
});

export const transaksi = sqliteTable("transaksi", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  barangId: integer("barang_id").notNull().references(() => barang.id),
  jenis: text("jenis").notNull(), // masuk | keluar
  jumlah: integer("jumlah").notNull(),
  keterangan: text("keterangan"),
  tanggal: text("tanggal").notNull(),
});
