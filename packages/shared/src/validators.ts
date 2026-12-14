import { z } from "zod";

export const barangSchema = z.object({
  nama: z.string().min(1),
  kategoriId: z.number().int().optional(),
  serialNumber: z.string().optional(),
  kondisi: z.enum(["baik", "rusak", "perbaikan"]).default("baik"),
  stok: z.number().int().min(0).default(0),
});

export const transaksiSchema = z.object({
  barangId: z.number().int(),
  jenis: z.enum(["masuk", "keluar"]),
  jumlah: z.number().int().positive(),
  keterangan: z.string().optional(),
});
