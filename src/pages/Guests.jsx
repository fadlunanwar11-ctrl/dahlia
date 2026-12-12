
import { useEffect, useState } from "react";
import { Check, Copy, FileSpreadsheet, MessageCircle, Pencil, Trash2, Users, X } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { apiRequest } from "../lib/api";

function Guests() {
  const invitationSlug = (() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-invitation"))?.slug || "undangan-kami";
    } catch {
      return "undangan-kami";
    }
  })();
  const guestKey = "dahlia-guests";
  const invitationId = (() => { try { return JSON.parse(localStorage.getItem("dahlia-invitation"))?.invitationId || null; } catch { return null; } })();

  const [guests, setGuests] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(guestKey)) || [];
    } catch {
      return [];
    }
  });

  const [wishes, setWishes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-wishes")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    function syncWishes(event) {
      if (event.key !== "dahlia-wishes") return;
      try {
        setWishes(event.newValue ? JSON.parse(event.newValue) : []);
      } catch {
        setWishes([]);
      }
    }

    window.addEventListener("storage", syncWishes);
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel("dahlia-rsvp");
      channel.onmessage = ({ data }) => {
        if (data?.id) {
          setWishes((previous) => {
            const updated = [data, ...previous.filter((wish) => wish.id !== data.id)];
            localStorage.setItem("dahlia-wishes", JSON.stringify(updated));
            return updated;
          });
        }
      };
      return () => {
        window.removeEventListener("storage", syncWishes);
        channel.close();
      };
    }
    return () => window.removeEventListener("storage", syncWishes);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest(`/rsvp/${encodeURIComponent(invitationSlug)}`, { auth: false })
      .then(({ rsvps = [] }) => {
        if (active) setWishes(rsvps.map((item) => ({
          ...item,
          attendance: item.attendance === "ATTENDING" ? "Ya, hadir"
            : item.attendance === "NOT_ATTENDING" ? "Maaf, belum bisa hadir" : "Masih belum yakin",
        })));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [invitationSlug]);

  const attendingWishes = wishes.filter((wish) => wish.attendance === "Ya, hadir");
  const attendingCount = attendingWishes.reduce((total, wish) => total + Number(wish.guestCount || 1), 0);
  const [guestName, setGuestName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [importError, setImportError] = useState("");

  useEffect(() => {
    if (!invitationId) return;
    let active = true;
    apiRequest(`/guests/${invitationId}`, { auth: true })
      .then(({ guests: remoteGuests = [] }) => {
        if (!active) return;
        setGuests(remoteGuests);
        localStorage.setItem(guestKey, JSON.stringify(remoteGuests));
      })
      .catch((error) => { if (active) setImportError(error.message); });
    return () => { active = false; };
  }, [invitationId]);

  async function reloadGuests() {
    if (!invitationId) return;
    const { guests: remoteGuests = [] } = await apiRequest(`/guests/${invitationId}`, { auth: true });
    setGuests(remoteGuests);
    localStorage.setItem(guestKey, JSON.stringify(remoteGuests));
  }

  async function addGuest(e) {
    e.preventDefault();
    const name = guestName.trim();
    if (!name) return;
    if (!invitationId) {
      setImportError("Buat pesanan dan undangan terlebih dahulu sebelum mengelola tamu.");
      return;
    }
    try {
      await apiRequest(`/guests/${invitationId}`, { method: "POST", auth: true, body: { name } });
      await reloadGuests();
      setGuestName("");
      setImportError("");
    } catch (error) { setImportError(error.message); }
  }

  async function removeGuest(id) {
    try {
      await apiRequest(`/guests/${invitationId}/${id}`, { method: "DELETE", auth: true });
      await reloadGuests();
    } catch (error) { setImportError(error.message); }
  }

  async function saveGuestEdit(id) {
    const name = editingName.trim();
    if (!name) return;
    try {
      await apiRequest(`/guests/${invitationId}/${id}`, { method: "PATCH", auth: true, body: { name } });
      await reloadGuests();
      setEditingId(null);
      setEditingName("");
    } catch (error) { setImportError(error.message); }
  }

  async function importSpreadsheet(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError("");
    try {
      let rows;
      if (file.name.toLowerCase().endsWith(".csv")) {
        rows = (await file.text()).replace(/^\\uFEFF/, "").split(/\\r?\\n/)
          .map((line) => [line.split(",")[0].replace(/^"|"$/g, "").trim()]);
      } else {
        const { default: readXlsxFile } = await import("read-excel-file/browser");
        rows = await readXlsxFile(file);
      }
      const names = rows.map((row) => String(row[0] || "").trim())
        .filter((name) => name && !["nama", "name", "nama tamu"].includes(name.toLowerCase()));
      if (!names.length) {
        setImportError("Tidak menemukan nama pada kolom pertama file.");
        return;
      }
      if (!invitationId) throw new Error("Buat pesanan dan undangan terlebih dahulu sebelum mengimpor tamu.");
      await apiRequest(`/guests/${invitationId}`, {
        method: "POST", auth: true, body: { guests: names.map((name) => ({ name })) },
      });
      await reloadGuests();
      setImportError(`${names.length} tamu berhasil diimpor ke database.`);
    } catch (error) {
      setImportError(error.message || "File tidak dapat dibaca. Gunakan format .xlsx atau .csv.");
    } finally {
      event.target.value = "";
    }
  }

  function getGuestLink(name) {
    const guest = guests.find((item) => item.name === name);\n    const params = new URLSearchParams({ to: name, ...(guest?.token ? { guest: guest.token } : {}) });

    return `${window.location.origin}/i/${invitationSlug}?${params}`;
  }

  async function copyLink(name) {
    const link = getGuestLink(name);

    try {
      await navigator.clipboard.writeText(link);
      alert("Link undangan berhasil disalin!");
    } catch {
      alert("Gagal menyalin link. Silakan coba lagi.");
    }
  }

  function shareWhatsApp(name) {
    const link = getGuestLink(name);

    const message =
      `Halo ${name}, kami mengundang Anda untuk hadir di acara pernikahan kami. Silakan buka undangan berikut: ${link}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <DashboardLayout title="Daftar Tamu">
      <main className="bg-dahlia-cream p-4 md:p-8">
        <div className="guests-heading">
          <span>DAHLIA INVITATION STUDIO</span>
          <h1>Guest Management</h1>
          <p>
            Kelola daftar tamu dan bagikan undangan
            personal kepada mereka.
          </p>
        </div>

        <section className="guest-summary">
          <Users size={24} />
          <div>
            <strong>{guests.length}</strong>
            <span>Total Tamu</span>
          </div>
        </section>

        <section className="guest-form-section">
          <h2>Tambah Tamu</h2>

          <form onSubmit={addGuest} className="guest-form">
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Masukkan nama tamu..."
            />

            <button type="submit">
              + Tambah Tamu
            </button>
            <label className="guest-import-button">
              <FileSpreadsheet size={16} /> Import Excel
              <input type="file" accept=".xlsx,.csv" onChange={importSpreadsheet} />
            </label>
          </form>
          <p className="guest-import-help">Excel (.xlsx) atau CSV: letakkan nama tamu pada kolom pertama.</p>
          {importError && <p className="guest-import-error" role="alert">{importError}</p>}
        </section>

        <section className="guest-list-section">
          <div className="guest-list-heading">
            <h2>Daftar Tamu</h2>
            <span>{guests.length} orang</span>
          </div>

          {guests.length === 0 ? (
            <p className="guest-empty">
              Belum ada tamu. Tambahkan nama tamu terlebih dahulu.
            </p>
          ) : (
            <div className="guest-list">
              {guests.map((guest, index) => (
                <div className="guest-item" key={guest.id}>
                  <div className="guest-identity">
                    <span>{index + 1}</span>
                    {editingId === guest.id ? (
                      <input value={editingName} onChange={(event) => setEditingName(event.target.value)} aria-label="Ubah nama tamu" />
                    ) : <strong>{guest.name}</strong>}
                  </div>

                  <div className="guest-actions">
                    {editingId === guest.id ? (
                      <>
                        <button type="button" title="Simpan perubahan" onClick={() => saveGuestEdit(guest.id)}><Check size={17} /></button>
                        <button type="button" title="Batal" onClick={() => setEditingId(null)}><X size={17} /></button>
                      </>
                    ) : (
                      <button type="button" title="Edit nama" onClick={() => { setEditingId(guest.id); setEditingName(guest.name); }}><Pencil size={17} /></button>
                    )}
                    <button
                      type="button"
                      title="Salin link"
                      onClick={() => copyLink(guest.name)}
                    >
                      <Copy size={17} />
                    </button>

                    <button
                      type="button"
                      title="Bagikan WhatsApp"
                      onClick={() => shareWhatsApp(guest.name)}
                    >
                      <MessageCircle size={17} />
                    </button>

                    <button
                      type="button"
                      title="Hapus tamu"
                      className="guest-delete"
                      onClick={() => removeGuest(guest.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="guest-list-section mt-6">
          <div className="guest-list-heading">
            <div>
              <h2>Konfirmasi Kehadiran</h2>
              <p className="mt-1 text-sm text-dahlia-muted">Rekap RSVP dan ucapan dari halaman undangan publik.</p>
            </div>
            <span>{wishes.length} respons</span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-dahlia-cream p-4"><strong className="block text-2xl">{attendingCount}</strong><span className="text-xs text-dahlia-muted">Tamu akan hadir</span></div>
            <div className="rounded-xl bg-dahlia-cream p-4"><strong className="block text-2xl">{attendingWishes.length}</strong><span className="text-xs text-dahlia-muted">Konfirmasi hadir</span></div>
            <div className="rounded-xl bg-dahlia-cream p-4"><strong className="block text-2xl">{wishes.filter((wish) => wish.attendance !== "Ya, hadir").length}</strong><span className="text-xs text-dahlia-muted">Belum / tidak hadir</span></div>
          </div>

          {wishes.length === 0 ? (
            <p className="guest-empty">Belum ada konfirmasi atau ucapan dari tamu.</p>
          ) : (
            <div className="mt-4 divide-y divide-dahlia-rose/10">
              {wishes.map((wish) => (
                <article className="py-4" key={wish.id}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <strong>{wish.name}</strong>
                      <p className="mt-1 text-xs text-dahlia-muted">{wish.attendance}{wish.guestCount > 0 ? " · " + wish.guestCount + " orang" : ""}</p>
                    </div>
                    <span className="rounded-full bg-dahlia-cream px-3 py-1 text-xs text-dahlia-rose">{wish.attendance === "Ya, hadir" ? "Hadir" : "Tidak hadir / belum pasti"}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm">{wish.message}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

    </DashboardLayout>
  );
}

export default Guests;
