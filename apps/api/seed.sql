INSERT INTO kategori (nama) VALUES ('Laptop'), ('Jaringan'), ('Kabel'), ('Aksesoris');
INSERT INTO lokasi (nama) VALUES ('Rak A1'), ('Rak B1');

INSERT INTO barang (kode, nama, merek, kategori_id, lokasi_id, satuan, stok, stok_minimum, kondisi)
VALUES
  ('BRG-001', 'Switch 24 Port', 'TP-Link', 2, 1, 'unit', 3, 1, 'baik'),
  ('BRG-002', 'Kabel UTP Cat6 (box)', 'Belden', 3, 2, 'box', 5, 2, 'baik'),
  ('BRG-003', 'Mouse USB', 'Logitech', 4, 2, 'unit', 10, 3, 'baik');

INSERT INTO transaksi (barang_id, jenis, jumlah, pihak, keterangan, tanggal)
VALUES (1, 'masuk', 3, 'Pemasok A', 'Pembelian awal', '2026-12-14');
