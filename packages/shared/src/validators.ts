import { z } from "zod";

export const kondisiEnum = z.enum(["baik", "rusak", "perbaikan"]);
export const jenisTransaksiEnum = z.enum(["masuk", "keluar"]);

export const kategoriSchema = z.object({
  nama: z.string().trim().min(1, "Nama kategori wajib diisi"),
});

export const lokasiSchema = z.object({
  nama: z.string().trim().min(1, "Nama lokasi wajib diisi"),
});

export const barangSchema = z.object({
  kode: z.string().trim().min(1, "Kode barang wajib diisi"),
  nama: z.string().trim().min(1, "Nama barang wajib diisi"),
  merek: z.string().trim().optional(),
  serialNumber: z.string().trim().optional(),
  kategoriId: z.number().int().positive().optional(),
  lokasiId: z.number().int().positive().optional(),
  satuan: z.string().trim().min(1).default("unit"),
  stok: z.number().int().min(0).default(0),
  stokMinimum: z.number().int().min(0).default(0),
  kondisi: kondisiEnum.default("baik"),
});

// khusus PUT: semua kolom opsional, stok tidak bisa diubah langsung
export const barangUpdateSchema = z.object({
  kode: z.string().trim().min(1).optional(),
  nama: z.string().trim().min(1).optional(),
  merek: z.string().trim().optional(),
  serialNumber: z.string().trim().optional(),
  kategoriId: z.number().int().positive().optional(),
  lokasiId: z.number().int().positive().optional(),
  satuan: z.string().trim().min(1).optional(),
  stokMinimum: z.number().int().min(0).optional(),
  kondisi: kondisiEnum.optional(),
});

export const transaksiSchema = z.object({
  barangId: z.number().int().positive(),
  jenis: jenisTransaksiEnum,
  jumlah: z.number().int().positive("Jumlah harus lebih dari 0"),
  pihak: z.string().trim().optional(),
  keterangan: z.string().trim().optional(),
  tanggal: z.string().min(1, "Tanggal wajib diisi"),
});

export type BarangInput = z.infer<typeof barangSchema>;
export type TransaksiInput = z.infer<typeof transaksiSchema>;
