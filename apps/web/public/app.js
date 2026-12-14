const API = (window.API_URL || "").replace(/\/$/, "");
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const today = () => new Date().toLocaleDateString("sv-SE");
const num = (n) => Number(n ?? 0).toLocaleString("id-ID");

const inputCls = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500";
const btnPrimary = "rounded-lg bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-700";
const btnGhost = "rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100";
const btnLink = "text-sm text-sky-700 hover:underline";
const th = "px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500";
const td = "px-4 py-2.5 text-sm";

const state = { kategori: [], lokasi: [], barang: [] };

// ---------- util ----------
async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    ...opts,
    headers: { "Content-Type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.detail?.map((d) => d.message).join(", ") || data?.error || "Terjadi kesalahan";
    throw new Error(msg);
  }
  return data;
}

function toast(msg, ok = true) {
  const t = document.createElement("div");
  t.className = "rounded-lg px-4 py-2 text-sm text-white shadow-lg " + (ok ? "bg-emerald-600" : "bg-red-600");
  t.textContent = msg;
  $("#toast").appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

const guard = (fn) => async (...a) => {
  try { await fn(...a); } catch (e) { toast(e.message, false); }
};

function openModal(title, html) {
  $("#modal").innerHTML = `
    <div data-close class="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div class="mt-8 w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="font-semibold">${esc(title)}</h2>
          <button data-close class="text-2xl leading-none text-slate-400 hover:text-slate-700">&times;</button>
        </div>
        ${html}
      </div>
    </div>`;
}
const closeModal = () => ($("#modal").innerHTML = "");
$("#modal").addEventListener("click", (e) => { if (e.target.hasAttribute("data-close")) closeModal(); });

const field = (label, name, o = {}) => `
  <label class="block text-sm">
    <span class="mb-1 block text-slate-600">${esc(label)}</span>
    <input name="${name}" type="${o.type || "text"}" value="${esc(o.value)}"
      ${o.required ? "required" : ""} ${o.min !== undefined ? `min="${o.min}"` : ""} class="${inputCls}">
  </label>`;

const selectField = (label, name, options, selected, required = false) => `
  <label class="block text-sm">
    <span class="mb-1 block text-slate-600">${esc(label)}</span>
    <select name="${name}" ${required ? "required" : ""} class="${inputCls}">
      ${required ? "" : '<option value="">(tidak ada)</option>'}
      ${options.map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(selected ?? "") ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
    </select>
  </label>`;

function formToObj(form, numeric = []) {
  const o = {};
  new FormData(form).forEach((v, k) => {
    v = String(v).trim();
    if (v === "") return;
    o[k] = numeric.includes(k) ? Number(v) : v;
  });
  return o;
}

async function loadMaster() {
  [state.kategori, state.lokasi] = await Promise.all([api("/kategori"), api("/lokasi")]);
}

const badgeKondisi = (k) => {
  const c = { baik: "bg-emerald-100 text-emerald-700", rusak: "bg-red-100 text-red-700", perbaikan: "bg-amber-100 text-amber-700" }[k] || "bg-slate-100 text-slate-600";
  return `<span class="rounded-full px-2 py-0.5 text-xs font-medium ${c}">${esc(k)}</span>`;
};
const badgeJenis = (j) =>
  `<span class="rounded-full px-2 py-0.5 text-xs font-medium ${j === "masuk" ? "bg-sky-100 text-sky-700" : "bg-orange-100 text-orange-700"}">${esc(j)}</span>`;

// ---------- Dashboard ----------
async function viewDashboard() {
  const d = await api("/dashboard");
  const card = (label, value, cls = "") => `
    <div class="rounded-xl border border-slate-200 bg-white p-4">
      <p class="text-sm text-slate-500">${label}</p>
      <p class="mt-1 text-2xl font-semibold ${cls}">${num(value)}</p>
    </div>`;
  $("#view").innerHTML = `
    <h2 class="mb-4 text-lg font-semibold">Dashboard</h2>
    <div class="grid gap-3 sm:grid-cols-3">
      ${card("Jenis barang", d.jenisBarang)}
      ${card("Total stok", d.totalStok)}
      ${card("Stok menipis", d.stokMenipis.length, d.stokMenipis.length ? "text-red-600" : "")}
    </div>
    <div class="mt-6 grid gap-4 md:grid-cols-2">
      <section class="rounded-xl border border-slate-200 bg-white p-4">
        <h3 class="mb-3 font-medium">Stok menipis</h3>
        ${d.stokMenipis.length
          ? `<ul class="divide-y divide-slate-100 text-sm">${d.stokMenipis.map((b) => `
              <li class="flex justify-between py-2"><span>${esc(b.kode)} · ${esc(b.nama)}</span>
              <span class="text-red-600">${num(b.stok)} / min ${num(b.stokMinimum)}</span></li>`).join("")}</ul>`
          : '<p class="text-sm text-slate-500">Semua stok aman.</p>'}
      </section>
      <section class="rounded-xl border border-slate-200 bg-white p-4">
        <h3 class="mb-3 font-medium">Transaksi terbaru</h3>
        ${d.transaksiTerbaru.length
          ? `<ul class="divide-y divide-slate-100 text-sm">${d.transaksiTerbaru.map((t) => `
              <li class="flex items-center justify-between py-2"><span>${esc(t.tanggal)} · ${esc(t.namaBarang)}</span>
              <span>${badgeJenis(t.jenis)} ${num(t.jumlah)}</span></li>`).join("")}</ul>`
          : '<p class="text-sm text-slate-500">Belum ada transaksi.</p>'}
      </section>
    </div>`;
}

// ---------- Barang ----------
async function viewBarang() {
  $("#view").innerHTML = `
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <h2 class="mr-auto text-lg font-semibold">Daftar Barang</h2>
      <input id="q" type="search" placeholder="Cari nama atau kode..." class="${inputCls} max-w-xs">
      <button id="btn-add" class="${btnPrimary}">+ Tambah barang</button>
    </div>
    <div id="tbl" class="overflow-x-auto rounded-xl border border-slate-200 bg-white"></div>`;
  $("#btn-add").onclick = guard(() => formBarang());
  let timer;
  $("#q").oninput = (e) => {
    clearTimeout(timer);
    timer = setTimeout(guard(() => loadBarang(e.target.value)), 250);
  };
  $("#tbl").onclick = guard(async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const item = state.barang.find((x) => x.id === Number(b.dataset.id));
    if (!item) return;
    if (b.dataset.act === "trx") formTransaksi(item);
    if (b.dataset.act === "edit") await formBarang(item);
    if (b.dataset.act === "del") {
      if (!confirm(`Hapus barang "${item.nama}"?`)) return;
      await api("/barang/" + item.id, { method: "DELETE" });
      toast("Barang dihapus");
      await loadBarang($("#q").value);
    }
  });
  await loadBarang("");
}

async function loadBarang(q) {
  const s = (q || "").trim();
  state.barang = await api("/barang" + (s ? "?q=" + encodeURIComponent(s) : ""));
  $("#tbl").innerHTML = state.barang.length
    ? `<table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50"><tr>
          <th class="${th}">Kode</th><th class="${th}">Nama</th><th class="${th}">Kategori</th>
          <th class="${th}">Lokasi</th><th class="${th}">Stok</th><th class="${th}">Kondisi</th><th class="${th}"></th>
        </tr></thead>
        <tbody class="divide-y divide-slate-100">
        ${state.barang.map((b) => `
          <tr>
            <td class="${td} font-mono text-xs">${esc(b.kode)}</td>
            <td class="${td}"><div class="font-medium">${esc(b.nama)}</div><div class="text-xs text-slate-500">${esc(b.merek || "")}</div></td>
            <td class="${td}">${esc(b.kategori || "-")}</td>
            <td class="${td}">${esc(b.lokasi || "-")}</td>
            <td class="${td} ${b.stok <= b.stokMinimum ? "font-semibold text-red-600" : ""}">${num(b.stok)} ${esc(b.satuan)}</td>
            <td class="${td}">${badgeKondisi(b.kondisi)}</td>
            <td class="${td} whitespace-nowrap text-right">
              <button data-act="trx" data-id="${b.id}" class="${btnLink}">Transaksi</button> ·
              <button data-act="edit" data-id="${b.id}" class="${btnLink}">Ubah</button> ·
              <button data-act="del" data-id="${b.id}" class="text-sm text-red-600 hover:underline">Hapus</button>
            </td>
          </tr>`).join("")}
        </tbody></table>`
    : '<p class="p-6 text-sm text-slate-500">Belum ada barang.</p>';
}

async function formBarang(item) {
  await loadMaster();
  const edit = Boolean(item);
  openModal(edit ? "Ubah barang" : "Tambah barang", `
    <form id="f" class="space-y-3">
      <div class="grid gap-3 sm:grid-cols-2">
        ${field("Kode", "kode", { value: item?.kode, required: true })}
        ${field("Nama", "nama", { value: item?.nama, required: true })}
        ${field("Merek", "merek", { value: item?.merek })}
        ${field("Serial number", "serialNumber", { value: item?.serialNumber })}
        ${selectField("Kategori", "kategoriId", state.kategori.map((k) => ({ value: k.id, label: k.nama })), item?.kategoriId)}
        ${selectField("Lokasi", "lokasiId", state.lokasi.map((l) => ({ value: l.id, label: l.nama })), item?.lokasiId)}
        ${field("Satuan", "satuan", { value: item?.satuan || "unit" })}
        ${field("Stok minimum", "stokMinimum", { type: "number", min: 0, value: item?.stokMinimum ?? 0 })}
        ${edit ? "" : field("Stok awal", "stok", { type: "number", min: 0, value: 0 })}
        ${selectField("Kondisi", "kondisi", ["baik", "rusak", "perbaikan"].map((k) => ({ value: k, label: k })), item?.kondisi || "baik", true)}
      </div>
      ${edit ? '<p class="text-xs text-slate-500">Stok diubah lewat menu Transaksi, bukan di sini.</p>' : ""}
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-close class="${btnGhost}">Batal</button>
        <button class="${btnPrimary}">Simpan</button>
      </div>
    </form>`);
  $("#f").onsubmit = guard(async (e) => {
    e.preventDefault();
    const body = formToObj(e.target, ["kategoriId", "lokasiId", "stok", "stokMinimum"]);
    await api(edit ? "/barang/" + item.id : "/barang", { method: edit ? "PUT" : "POST", body });
    closeModal();
    toast(edit ? "Barang diperbarui" : "Barang ditambahkan");
    await loadBarang($("#q").value);
  });
}

function formTransaksi(item) {
  openModal(`Transaksi: ${item.nama}`, `
    <p class="mb-3 text-sm text-slate-600">Stok saat ini: <b>${num(item.stok)} ${esc(item.satuan)}</b></p>
    <form id="f" class="space-y-3">
      <input type="hidden" name="barangId" value="${item.id}">
      <div class="grid gap-3 sm:grid-cols-2">
        ${selectField("Jenis", "jenis", [{ value: "masuk", label: "Barang masuk" }, { value: "keluar", label: "Barang keluar" }], "masuk", true)}
        ${field("Jumlah", "jumlah", { type: "number", min: 1, value: 1, required: true })}
        ${field("Tanggal", "tanggal", { type: "date", value: today(), required: true })}
        ${field("Pemasok / penerima", "pihak")}
      </div>
      ${field("Keterangan", "keterangan")}
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-close class="${btnGhost}">Batal</button>
        <button class="${btnPrimary}">Catat</button>
      </div>
    </form>`);
  $("#f").onsubmit = guard(async (e) => {
    e.preventDefault();
    const body = formToObj(e.target, ["barangId", "jumlah"]);
    await api("/transaksi", { method: "POST", body });
    closeModal();
    toast("Transaksi tercatat");
    await loadBarang($("#q").value);
  });
}

// ---------- Riwayat ----------
async function viewTransaksi() {
  const rows = await api("/transaksi");
  $("#view").innerHTML = `
    <h2 class="mb-4 text-lg font-semibold">Riwayat Transaksi</h2>
    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white">
    ${rows.length
      ? `<table class="min-w-full divide-y divide-slate-200">
          <thead class="bg-slate-50"><tr>
            <th class="${th}">Tanggal</th><th class="${th}">Barang</th><th class="${th}">Jenis</th>
            <th class="${th}">Jumlah</th><th class="${th}">Pihak</th><th class="${th}">Keterangan</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
          ${rows.map((t) => `<tr>
            <td class="${td}">${esc(t.tanggal)}</td>
            <td class="${td}">${esc(t.kodeBarang)} · ${esc(t.namaBarang)}</td>
            <td class="${td}">${badgeJenis(t.jenis)}</td>
            <td class="${td}">${num(t.jumlah)}</td>
            <td class="${td}">${esc(t.pihak || "-")}</td>
            <td class="${td}">${esc(t.keterangan || "-")}</td></tr>`).join("")}
          </tbody></table>`
      : '<p class="p-6 text-sm text-slate-500">Belum ada transaksi.</p>'}
    </div>`;
}

// ---------- Kategori & Lokasi ----------
async function viewMaster() {
  await loadMaster();
  const panel = (kind, title) => `
    <section class="rounded-xl border border-slate-200 bg-white p-4">
      <h3 class="mb-3 font-medium">${title}</h3>
      <form data-kind="${kind}" class="mb-3 flex gap-2">
        <input name="nama" required placeholder="Nama ${title.toLowerCase()} baru" class="${inputCls}">
        <button class="${btnPrimary}">Tambah</button>
      </form>
      <ul class="divide-y divide-slate-100 text-sm">
        ${state[kind].length
          ? state[kind].map((r) => `<li class="flex items-center justify-between py-2"><span>${esc(r.nama)}</span>
              <button data-kind="${kind}" data-id="${r.id}" class="text-red-600 hover:underline">Hapus</button></li>`).join("")
          : '<li class="py-2 text-slate-500">Belum ada data.</li>'}
      </ul>
    </section>`;
  $("#view").innerHTML = `<div class="grid gap-4 md:grid-cols-2">${panel("kategori", "Kategori")}${panel("lokasi", "Lokasi")}</div>`;

  $("#view").onsubmit = guard(async (e) => {
    e.preventDefault();
    const kind = e.target.dataset.kind;
    await api("/" + kind, { method: "POST", body: { nama: e.target.nama.value.trim() } });
    toast("Ditambahkan");
    await viewMaster();
  });
  $("#view").onclick = guard(async (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b || !confirm("Hapus data ini?")) return;
    await api(`/${b.dataset.kind}/${b.dataset.id}`, { method: "DELETE" });
    toast("Dihapus");
    await viewMaster();
  });
}

// ---------- router ----------
const routes = { dashboard: viewDashboard, barang: viewBarang, transaksi: viewTransaksi, master: viewMaster };

async function router() {
  const name = routes[location.hash.slice(1)] ? location.hash.slice(1) : "dashboard";
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.className = "rounded-md px-3 py-1.5 " + (a.dataset.nav === name ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800");
  });
  const view = $("#view");
  view.onclick = null;
  view.onsubmit = null;
  view.innerHTML = '<p class="p-6 text-sm text-slate-500">Memuat...</p>';
  try {
    await routes[name]();
  } catch (e) {
    view.innerHTML = `<div class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p class="font-medium">Gagal memuat data.</p>
      <p class="mt-1">${esc(e.message)}</p>
      <p class="mt-2 text-red-600">Pastikan API berjalan (<code>pnpm wrangler dev</code>) dan alamat di <code>config.js</code> benar.</p>
    </div>`;
  }
}
window.addEventListener("hashchange", router);
router();
