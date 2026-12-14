CREATE TABLE `barang` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`merek` text,
	`serial_number` text,
	`kategori_id` integer,
	`lokasi_id` integer,
	`satuan` text DEFAULT 'unit' NOT NULL,
	`stok` integer DEFAULT 0 NOT NULL,
	`stok_minimum` integer DEFAULT 0 NOT NULL,
	`kondisi` text DEFAULT 'baik' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`kategori_id`) REFERENCES `kategori`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`lokasi_id`) REFERENCES `lokasi`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `barang_kode_unique` ON `barang` (`kode`);--> statement-breakpoint
CREATE TABLE `kategori` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kategori_nama_unique` ON `kategori` (`nama`);--> statement-breakpoint
CREATE TABLE `lokasi` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lokasi_nama_unique` ON `lokasi` (`nama`);--> statement-breakpoint
CREATE TABLE `transaksi` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`barang_id` integer NOT NULL,
	`jenis` text NOT NULL,
	`jumlah` integer NOT NULL,
	`pihak` text,
	`keterangan` text,
	`tanggal` text NOT NULL,
	FOREIGN KEY (`barang_id`) REFERENCES `barang`(`id`) ON UPDATE no action ON DELETE no action
);
