import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus, Search, Pencil, Trash2, Eye, EyeOff, Save, X,
  Palette, Type, Frame, Flower2, Image as ImageIcon, ExternalLink, Copy, Upload, Check, Library, Trash,
} from "lucide-react";
import templates from "../data/templates";
import InvitationPageContent from "../components/InvitationPageContent";

const STORAGE_KEY = "dahlia-admin-templates";
const PREVIEW_STORAGE_PREFIX = "dahlia-template-preview:";
const MEDIA_STORAGE_KEY = "dahlia-media-library";
const MAX_ASSET_SIZE = 700 * 1024;
function readMediaLibrary() {
  try { const saved = JSON.parse(localStorage.getItem(MEDIA_STORAGE_KEY)); return Array.isArray(saved) ? saved : []; }
  catch { return []; }
}

const defaultDesign = {
  primaryColor: "#a76d72",
  backgroundColor: "#fffdfb",
  textColor: "#332c2b",
  headingFont: "Playfair Display",
  bodyFont: "DM Sans",
  frameColor: "#b89b68",
  frameStyle: "double",
  ornaments: true,
};

function createInitialTemplates() {
  return templates.map((template) => ({
    ...template,
    status: "published",
    design: { ...defaultDesign },
    assets: { cover: "", floralTop: "", floralBottom: "", frame: "" },
  }));
}

function readTemplates() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : createInitialTemplates();
  } catch {
    return createInitialTemplates();
  }
}

const emptyTemplate = {
  name: "",
  slug: "",
  category: "Floral Romance",
  description: "",
  price: 39000,
  status: "draft",
  design: { ...defaultDesign },
  assets: { cover: "", floralTop: "", floralBottom: "", frame: "" },
};

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function AdminTemplates() {
  const [items, setItems] = useState(readTemplates);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTemplate);
  const [notice, setNotice] = useState("");
  const [mediaItems, setMediaItems] = useState(readMediaLibrary);
  const [activeAssetSlot, setActiveAssetSlot] = useState("cover");
  const uploadInputRef = useRef(null);
  const previewChannelRef = useRef(null);

  const filtered = useMemo(
    () => items.filter((item) =>
      `${item.name} ${item.category} ${item.slug}`.toLowerCase().includes(query.toLowerCase())
    ),
    [items, query]
  );

  function persist(nextItems) {
    setItems(nextItems);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
  }

  function startCreate() {
    setEditing("new");
    setForm({ ...emptyTemplate, design: { ...defaultDesign }, assets: { ...emptyTemplate.assets } });
    setNotice("");
  }

  function startEdit(item) {
    setEditing(item.id);
    setForm({
      ...item,
      design: { ...defaultDesign, ...item.design },
      assets: { ...emptyTemplate.assets, ...item.assets },
    });
    setNotice("");
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateDesign(field, value) {
    setForm((current) => ({
      ...current,
      design: { ...current.design, [field]: value },
    }));
  }

  function updateAsset(field, value) {
    setForm((current) => ({ ...current, assets: { ...current.assets, [field]: value } }));
  }

  function saveMediaLibrary(nextItems) {
    try {
      localStorage.setItem(MEDIA_STORAGE_KEY, JSON.stringify(nextItems));
      setMediaItems(nextItems);
      return true;
    } catch {
      setNotice("Penyimpanan browser penuh. Hapus beberapa aset atau gunakan gambar yang lebih kecil.");
      return false;
    }
  }

  function uploadAsset(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setNotice("Format yang didukung: PNG, JPG, dan WebP.");
      return;
    }
    if (file.size > MAX_ASSET_SIZE) {
      setNotice("Ukuran maksimal setiap gambar adalah 700 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const asset = { id: "asset-" + Date.now(), name: file.name, type: file.type, dataUrl: reader.result };
      if (saveMediaLibrary([...mediaItems, asset])) setNotice("Aset berhasil ditambahkan ke Asset Library.");
    };
    reader.onerror = () => setNotice("Gagal membaca file gambar.");
    reader.readAsDataURL(file);
  }

  function useMediaAsset(asset, slot) {
    updateAsset(slot, asset.dataUrl);
    setActiveAssetSlot(slot);
    setNotice(asset.name + " dipakai untuk " + assetSlotLabels[slot] + ".");
  }

  function removeMediaAsset(asset) {
    if (!window.confirm("Hapus aset " + asset.name + " dari Asset Library?")) return;
    const next = mediaItems.filter((item) => item.id !== asset.id);
    if (saveMediaLibrary(next)) {
      setForm((current) => ({ ...current, assets: Object.fromEntries(Object.entries(current.assets).map(([slot, value]) => [slot, value === asset.dataUrl ? "" : value])) }));
      setNotice("Aset dihapus dari library.");
    }
  }

  function saveTemplate(event) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) {
      setNotice("Nama template wajib diisi.");
      return;
    }

    const slug = slugify(form.slug || name);
    if (!slug) {
      setNotice("Slug template tidak valid.");
      return;
    }
    const duplicate = items.some((item) => item.slug === slug && item.id !== editing);
    if (duplicate) {
      setNotice("Slug sudah digunakan. Gunakan nama atau slug lain.");
      return;
    }

    const savedItem = {
      ...form,
      id: editing === "new" ? `custom-${Date.now()}` : editing,
      name,
      slug,
      price: Number(form.price) || 0,
    };
    const nextItems = editing === "new"
      ? [...items, savedItem]
      : items.map((item) => item.id === editing ? savedItem : item);

    persist(nextItems);
    setEditing(null);
    setNotice("Template berhasil disimpan di browser ini.");
  }

  function toggleStatus(item) {
    const nextItems = items.map((current) =>
      current.id === item.id
        ? { ...current, status: current.status === "published" ? "draft" : "published" }
        : current
    );
    persist(nextItems);
  }

  function deleteTemplate(item) {
    if (item.id <= 3) {
      setNotice("Template bawaan Dahlia tidak bisa dihapus dari manager ini.");
      return;
    }
    if (!window.confirm(`Hapus template "${item.name}"?`)) return;
    persist(items.filter((current) => current.id !== item.id));
  }

  const previewSlug = slugify(form.slug || form.name) || "preview-template";
  const previewUrl = `/admin/template-preview/${previewSlug}`;
  const previewInvitation = useMemo(() => ({
    couple: { groomName: "Adrian", brideName: "Amelia" },
    event: {
      date: "2027-12-12",
      time: "09:00",
      venue: "The Grand Wedding Hall",
      address: "Kebumen, Jawa Tengah",
    },
    cover: { imageData: "" },
    parents: {
      groomFather: "Bapak Ahmad",
      groomMother: "Ibu Siti",
      brideFather: "Bapak Budi",
      brideMother: "Ibu Rina",
    },
    loveStory: [
      { id: 1, title: "Awal Pertemuan", date: "2022-02-14", description: "Dari pertemuan sederhana, tumbuh cerita yang istimewa." },
      { id: 2, title: "Hari Lamaran", date: "2026-06-20", description: "Dengan restu keluarga, kami memantapkan langkah bersama." },
    ],
    gallery: [],
    gift: { bankName: "Bank Dahlia", accountNumber: "1234567890", accountHolder: "Amelia" },
    design: {},
    templateSlug: previewSlug,
  }), [previewSlug]);

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return undefined;
    previewChannelRef.current = new BroadcastChannel("dahlia-template-preview");
    return () => {
      previewChannelRef.current?.close();
      previewChannelRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!editing) return;
    try {
      const previewDraft = {
        template: {
          ...form,
          slug: previewSlug,
          design: form.design,
          assets: form.assets,
        },
        invitation: {
          ...previewInvitation,
          cover: { imageData: form.assets.cover || "" },
        },
        updatedAt: Date.now(),
      };
      localStorage.setItem(`${PREVIEW_STORAGE_PREFIX}${previewSlug}`, JSON.stringify(previewDraft));
      previewChannelRef.current?.postMessage({ slug: previewSlug, draft: previewDraft });
    } catch (error) {
      console.error("Draft preview tidak dapat disimpan.", error);
    }
  }, [editing, form, previewSlug, previewInvitation]);

  function openPreview() {
    window.open(previewUrl, "_blank", "noopener,noreferrer");
  }

  async function copyPreviewUrl() {
    const absoluteUrl = `${window.location.origin}${previewUrl}`;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setNotice("URL preview berhasil disalin.");
    } catch {
      setNotice(`URL preview: ${absoluteUrl}`);
    }
  }

  const publishedCount = items.filter((item) => item.status === "published").length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a76d72]">Design library</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold md:text-4xl">Template Manager</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#817774]">
            Kelola koleksi desain undangan Dahlia. Buat identitas visual, atur aset, lalu simpan sebagai draft atau published.
          </p>
        </div>
        <button onClick={startCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#a76d72] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#87545a]">
          <Plus size={17} /> Tambah template
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total template" value={items.length} icon={Palette} />
        <StatCard label="Published" value={publishedCount} icon={Eye} />
        <StatCard label="Draft" value={items.length - publishedCount} icon={EyeOff} />
      </div>

      {notice && !editing && (
        <div role="status" className="rounded-xl border border-[#a76d72]/20 bg-white px-4 py-3 text-sm text-[#87545a]">{notice}</div>
      )}

      {editing && (
        <form onSubmit={saveTemplate} className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-black/5 px-5 py-4 md:px-7">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a76d72]">Visual builder · Basic setup</p>
              <h2 className="mt-1 text-xl font-semibold">{editing === "new" ? "Buat template baru" : "Edit template"}</h2>
            </div>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-2 text-[#817774] hover:bg-[#f8f2ed]" aria-label="Tutup editor"><X size={19} /></button>
          </div>

          <div className="grid gap-7 p-5 md:p-7 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-7">
              <section className="space-y-4">
                <SectionTitle icon={Palette} title="Informasi template" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Nama template">
                    <input value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Contoh: Dahlia Blossom" className={inputClass} />
                  </Field>
                  <Field label="Slug">
                    <input value={form.slug} onChange={(event) => updateField("slug", event.target.value)} placeholder={slugify(form.name) || "dahlia-blossom"} className={inputClass} />
                  </Field>
                  <Field label="Kategori">
                    <select value={form.category} onChange={(event) => updateField("category", event.target.value)} className={inputClass}>
                      <option>Classic Elegance</option><option>Floral Romance</option><option>Modern Minimalist</option><option>Traditional</option><option>Luxury</option>
                    </select>
                  </Field>
                  <Field label="Harga (Rp)">
                    <input type="number" min="0" value={form.price} onChange={(event) => updateField("price", event.target.value)} className={inputClass} />
                  </Field>
                </div>
                <Field label="Deskripsi">
                  <textarea rows="2" value={form.description} onChange={(event) => updateField("description", event.target.value)} placeholder="Ceritakan karakter desain template..." className={inputClass} />
                </Field>
              </section>

              <section className="space-y-4">
                <SectionTitle icon={Palette} title="Identitas warna" />
                <div className="grid gap-4 sm:grid-cols-3">
                  <ColorField label="Warna utama" value={form.design.primaryColor} onChange={(value) => updateDesign("primaryColor", value)} />
                  <ColorField label="Background" value={form.design.backgroundColor} onChange={(value) => updateDesign("backgroundColor", value)} />
                  <ColorField label="Warna teks" value={form.design.textColor} onChange={(value) => updateDesign("textColor", value)} />
                  <ColorField label="Warna frame" value={form.design.frameColor} onChange={(value) => updateDesign("frameColor", value)} />
                </div>
              </section>

              <section className="space-y-4">
                <SectionTitle icon={Type} title="Typography" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Font heading">
                    <select value={form.design.headingFont} onChange={(event) => updateDesign("headingFont", event.target.value)} className={inputClass}>
                      <option>Playfair Display</option><option>DM Sans</option><option>Georgia</option><option>Cormorant Garamond</option>
                    </select>
                  </Field>
                  <Field label="Font body">
                    <select value={form.design.bodyFont} onChange={(event) => updateDesign("bodyFont", event.target.value)} className={inputClass}>
                      <option>DM Sans</option><option>Arial</option><option>Georgia</option><option>Inter</option>
                    </select>
                  </Field>
                </div>
              </section>

              <section className="space-y-4">
                <SectionTitle icon={Frame} title="Frame dan ornamen" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Gaya frame">
                    <select value={form.design.frameStyle} onChange={(event) => updateDesign("frameStyle", event.target.value)} className={inputClass}>
                      <option value="single">Single line</option><option value="double">Double line</option><option value="rounded">Rounded</option><option value="none">Tanpa frame</option>
                    </select>
                  </Field>
                  <label className="flex items-center gap-3 rounded-xl border border-black/10 px-3 py-3 text-sm">
                    <input type="checkbox" checked={form.design.ornaments} onChange={(event) => updateDesign("ornaments", event.target.checked)} className="h-4 w-4 accent-[#a76d72]" />
                    Aktifkan ornamen bunga
                  </label>
                </div>
              </section>

              <section className="space-y-4">
                <SectionTitle icon={ImageIcon} title="Aset template (URL)" />
                <p className="text-xs leading-5 text-[#817774]">Untuk tahap awal, masukkan URL gambar yang sudah tersedia. Upload file lokal dan penyimpanan aset akan dibuat pada tahap berikutnya.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Cover image URL"><input value={form.assets.cover} onChange={(event) => updateAsset("cover", event.target.value)} placeholder="https://..." className={inputClass} /></Field>
                  <Field label="Floral top URL"><input value={form.assets.floralTop} onChange={(event) => updateAsset("floralTop", event.target.value)} placeholder="https://..." className={inputClass} /></Field>
                  <Field label="Floral bottom URL"><input value={form.assets.floralBottom} onChange={(event) => updateAsset("floralBottom", event.target.value)} placeholder="https://..." className={inputClass} /></Field>
                  <Field label="Frame asset URL"><input value={form.assets.frame} onChange={(event) => updateAsset("frame", event.target.value)} placeholder="https://..." className={inputClass} /></Field>
                </div>
              </section>

              <section className="space-y-4">
                <SectionTitle icon={Eye} title="Publikasi" />
                <Field label="Status template">
                  <select value={form.status} onChange={(event) => updateField("status", event.target.value)} className={inputClass}>
                    <option value="draft">Draft</option><option value="published">Published</option>
                  </select>
                </Field>
              </section>
            </div>

            <aside className="space-y-4">
              <div className="sticky top-5 rounded-2xl bg-[#f8f6f3] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#817774]">Live preview</span>
                    <p className="mt-1 text-[11px] text-[#817774]">Renderer undangan asli Dahlia</p>
                  </div>
                  <Flower2 size={17} className="shrink-0 text-[#a76d72]" />
                </div>
                <div className="mb-3 flex gap-2">
                  <button type="button" onClick={openPreview} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#a76d72] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#87545a]">
                    <ExternalLink size={14} /> Buka URL Preview
                  </button>
                  <button type="button" onClick={copyPreviewUrl} className="inline-flex items-center justify-center gap-2 rounded-lg border border-black/10 px-3 py-2.5 text-xs font-semibold text-[#665b57] hover:bg-white" aria-label="Salin URL preview">
                    <Copy size={14} />
                  </button>
                </div>
                <p className="mb-3 break-all rounded-lg bg-white px-3 py-2 text-[10px] text-[#817774]">{window.location.origin}{previewUrl}</p>
                <div className="max-h-[78vh] overflow-y-auto rounded-xl border border-black/10 bg-white shadow-sm">
                  <div className="mx-auto w-full max-w-[390px]">
                    <InvitationPageContent
                      preview
                      guestName="Nama Tamu"
                      invitation={previewInvitation}
                      templateOverride={{
                        ...form,
                        slug: previewSlug,
                        design: form.design,
                        assets: form.assets,
                      }}
                    />
                  </div>
                </div>
                <p className="mt-3 text-center text-xs leading-5 text-[#817774]">Perubahan warna, font, frame, dan ornamen langsung dirender pada seluruh bagian undangan. Simpan untuk menerapkannya ke template.</p>
              </div>
            </aside>
          </div>

          {notice && <p role="alert" className="mx-5 mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 md:mx-7">{notice}</p>}
          <div className="flex flex-col-reverse justify-end gap-2 border-t border-black/5 bg-[#fcfbf9] px-5 py-4 sm:flex-row md:px-7">
            <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-black/10 px-5 py-3 text-sm font-semibold text-[#665b57]">Batal</button>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#a76d72] px-5 py-3 text-sm font-semibold text-white hover:bg-[#87545a]"><Save size={16} /> Simpan template</button>
          </div>
        </form>
      )}

      <section className="overflow-hidden rounded-2xl border border-black/5 bg-white">
        <div className="flex flex-col gap-3 border-b border-black/5 p-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <div><h2 className="text-lg font-semibold">Semua template</h2><p className="mt-1 text-xs text-[#817774]">{items.length} desain dalam library</p></div>
          <label className="flex items-center gap-2 rounded-xl border border-black/10 px-3 py-2.5 sm:w-72">
            <Search size={16} className="text-[#817774]" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari template..." className="w-full bg-transparent text-sm outline-none" />
          </label>
        </div>
        <div className="divide-y divide-black/5">
          {filtered.map((item) => (
            <article key={item.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center md:px-6">
              <div className="grid h-20 w-16 shrink-0 place-items-center rounded-lg border text-[#a76d72]" style={{ background: item.design?.backgroundColor || "#fffdfb", borderColor: item.design?.frameColor || "#b89b68" }}>
                <Flower2 size={27} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{item.name}</h3>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{item.status === "published" ? "Published" : "Draft"}</span>
                </div>
                <p className="mt-1 text-xs text-[#817774]">{item.category} · /{item.slug}</p>
                <p className="mt-1 text-xs text-[#817774]">Rp {Number(item.price).toLocaleString("id-ID")}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => startEdit(item)} className="inline-flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-xs font-semibold hover:bg-[#f8f6f3]"><Pencil size={14} /> Edit</button>
                <button onClick={() => toggleStatus(item)} className="inline-flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-xs font-semibold hover:bg-[#f8f6f3]">{item.status === "published" ? <EyeOff size={14} /> : <Eye size={14} />}{item.status === "published" ? "Jadikan draft" : "Publish"}</button>
                <button onClick={() => deleteTemplate(item)} disabled={Number(item.id) <= 3} className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30" aria-label={`Hapus ${item.name}`}><Trash2 size={14} /></button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && <p className="p-10 text-center text-sm text-[#817774]">Tidak ada template yang cocok dengan pencarian.</p>}
        </div>
      </section>
      <p className="text-xs leading-5 text-[#817774]">Catatan: data manager tersimpan di localStorage browser ini. Template Published akan muncul di katalog pada browser yang sama. Sinkronisasi lintas perangkat memerlukan backend/database.</p>
    </div>
  );
}

const inputClass = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#a76d72] focus:ring-2 focus:ring-[#a76d72]/10";

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-black/5 bg-white p-5">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f8f2ed] text-[#a76d72]"><Icon size={19} /></span>
      <div><p className="text-xs text-[#817774]">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title }) {
  return <h3 className="flex items-center gap-2 text-sm font-semibold"><Icon size={17} className="text-[#a76d72]" />{title}</h3>;
}

function Field({ label, children }) {
  return <label className="flex flex-col gap-2 text-xs font-semibold text-[#665b57]">{label}{children}</label>;
}

function ColorField({ label, value, onChange }) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-black/10 p-3">
      <input type="color" value={value} onChange={(event) => onChange(event.target.value)} className="h-9 w-10 cursor-pointer rounded border-0 bg-transparent p-0" />
      <span className="min-w-0"><span className="block text-xs font-semibold">{label}</span><span className="mt-1 block text-[10px] uppercase text-[#817774]">{value}</span></span>
    </label>
  );
}

export default AdminTemplates;
