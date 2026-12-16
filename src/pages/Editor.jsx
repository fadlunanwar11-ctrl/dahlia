import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import InvitationPageContent from "../components/InvitationPageContent";
import { readOptimizedImage } from "../utils/imageUpload";
import { apiRequest, uploadImage } from "../lib/api";

const defaultTemplateDesign = {
  primaryColor: "#B77C81",
  backgroundColor: "#FFFDFC",
  textColor: "#493A37",
  headingFont: "Playfair Display",
  bodyFont: "DM Sans",
  frameColor: "#B49A75",
  frameStyle: "double",
  ornaments: true,
};

function readCachedInvitationContext() {
  try {
    const saved = JSON.parse(localStorage.getItem("dahlia-invitation")) || {};
    return {
      id: saved.id || saved.invitationId || "",
      invitationId: saved.invitationId || saved.id || "",
      slug: saved.slug || "",
      templateSlug: saved.templateSlug || "",
      published: saved.published === true,
    };
  } catch {
    return {};
  }
}

function createEmptyInvitation() {
  return {
    couple: { groomName: "", brideName: "" },
    event: {
      date: "", time: "", venue: "", address: "", mapsUrl: "",
      akad: { date: "", time: "", venue: "", address: "", mapsUrl: "" },
      resepsi: { date: "", time: "", venue: "", address: "", mapsUrl: "" },
    },
    openingQuote: "",
    cover: { guestName: "", musicUrl: "", imageData: "" },
    parents: { groomFather: "", groomMother: "", brideFather: "", brideMother: "" },
    loveStory: [],
    gift: { bankName: "", accountNumber: "", accountHolder: "", qrisImage: "" },
    design: {},
    gallery: [],
    published: false,
    slug: "",
    templateSlug: "",
    invitationId: "",
  };
}

function cacheInvitationContext(invitation) {
  try {
    localStorage.setItem("dahlia-invitation", JSON.stringify({
      id: invitation.id || invitation.invitationId || "",
      invitationId: invitation.invitationId || invitation.id || "",
      slug: invitation.slug || "",
      templateSlug: invitation.templateSlug || "",
      published: invitation.published === true,
    }));
  } catch (error) {
    console.warn("Cache metadata undangan dilewati; data utama tetap tersimpan di server.", error);
  }
}

function Editor() {
  const account = (() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-account"));
    } catch {
      return null;
    }
  })();
  const [invitation, setInvitation] = useState(() => ({
    ...createEmptyInvitation(),
    ...readCachedInvitationContext(),
  }));
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [loadingInvitation, setLoadingInvitation] = useState(true);
  const [templateError, setTemplateError] = useState("");
  const [saved, setSaved] = useState(false);
  const [activePanel, setActivePanel] = useState("theme");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/invitations/mine", { auth: true })
      .then(({ invitations: remote = [] }) => {
        if (!active) return;
        const current = remote[0];
        if (!current) {
          setSaveError("Undangan belum tersedia. Buat pesanan melalui katalog terlebih dahulu.");
          return;
        }
        const defaults = createEmptyInvitation();
        const data = current.data || {};
        const normalized = {
          ...defaults,
          ...data,
          id: current.id,
          invitationId: current.id,
          slug: current.slug,
          published: current.published,
          couple: { ...defaults.couple, ...data.couple },
          event: {
            ...defaults.event,
            ...data.event,
            akad: { ...defaults.event.akad, ...data.event?.akad },
            resepsi: { ...defaults.event.resepsi, ...data.event?.resepsi },
          },
          cover: { ...defaults.cover, ...data.cover },
          parents: { ...defaults.parents, ...data.parents },
          gift: { ...defaults.gift, ...data.gift },
          design: { ...defaults.design, ...data.design },
          loveStory: Array.isArray(data.loveStory) ? data.loveStory.slice(0, 3) : [],
          gallery: Array.isArray(data.gallery) ? data.gallery : [],
          templateSlug: data.templateSlug || current.template?.slug || "",
        };
        setCurrentTemplate(current.template || null);
        setInvitation(normalized);
      })
      .catch((error) => {
        if (active) setSaveError(error.message || "Undangan tidak dapat dimuat dari server.");
      })
      .finally(() => { if (active) setLoadingInvitation(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/templates", { auth: false })
      .then(({ templates: remote = [] }) => {
        if (!active) return;
        setAvailableTemplates(remote
          .filter((template) => template.status === "PUBLISHED")
          .map((template) => ({ ...template, status: template.status.toLowerCase() })));
      })
      .catch((error) => {
        if (active) setTemplateError(error.message || "Template gagal dimuat dari server.");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    cacheInvitationContext(invitation);
    window.dispatchEvent(
      new CustomEvent("dahlia-invitation-updated", {
        detail: { invitation, accountEmail: account?.email || null },
      }),
    );
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel("dahlia-invitation");
      channel.postMessage({ invitation, accountEmail: account?.email || null });
      channel.close();
    }
  }, [invitation, account?.email]);

  async function saveInvitation() {
    if (!invitation.invitationId) {
      setSaveError("Undangan ini belum terhubung ke pesanan server. Buat pesanan melalui halaman katalog terlebih dahulu.");
      return;
    }

    try {
      await apiRequest(`/invitations/${invitation.invitationId}`, {
        method: "PATCH", auth: true, body: { data: invitation },
      });
    } catch (error) {
      setSaveError(error.message || "Gagal menyimpan undangan ke server.");
      return;
    }

    cacheInvitationContext(invitation);

    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel("dahlia-invitation");
      channel.postMessage({ invitation, accountEmail: account?.email || null });
      channel.close();
    }
    window.dispatchEvent(new CustomEvent("dahlia-invitation-updated", {
      detail: { invitation, accountEmail: account?.email || null },
    }));
    setSaved(true);
    setSaveError("");
    window.setTimeout(() => setSaved(false), 1800);
  }

  async function handleImageUpload(event, section, field, maxDimension) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imageData = await readOptimizedImage(file, maxDimension);
      const imageUrl = await uploadImage(imageData);
      if (section === "gallery") {
        setInvitation((previous) => ({
          ...previous,
          gallery: [
            ...previous.gallery,
            { id: Date.now(), imageData: imageUrl, caption: "" },
          ].slice(0, 12),
        }));
      } else {
        handleChange(section, field, imageUrl);
      }
      setSaveError("");
    } catch (error) {
      setSaveError(error.message);
    } finally {
      event.target.value = "";
    }
  }

  function removeGalleryImage(id) {
    setInvitation((previous) => ({
      ...previous,
      gallery: previous.gallery.filter((image) => image.id !== id),
    }));
  }

  async function setPublished(published) {
    if (!invitation.invitationId) {
      setSaveError("Simpan pesanan melalui backend terlebih dahulu sebelum menerbitkan undangan.");
      return;
    }
    try {
      await apiRequest(`/invitations/${invitation.invitationId}`, {
        method: "PATCH", auth: true, body: { data: invitation },
      });
      await apiRequest(`/invitations/${invitation.invitationId}/publish`, {
        method: "PATCH", auth: true, body: { published },
      });
      setInvitation((previous) => ({ ...previous, published }));
      setSaveError("");
    } catch (error) {
      setSaveError(error.message || "Status publikasi gagal diperbarui.");
    }
  }

  function handleChange(section, field, value) {
    setInvitation((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));
  }

  function handleEventDetailChange(eventName, field, value) {
    setInvitation((previous) => ({
      ...previous,
      event: {
        ...previous.event,
        [eventName]: {
          ...previous.event[eventName],
          [field]: value,
        },
      },
    }));
  }

  function handleStoryChange(id, field, value) {
    setInvitation((previous) => ({
      ...previous,
      loveStory: previous.loveStory.map((story) =>
        story.id === id ? { ...story, [field]: value } : story,
      ),
    }));
  }

  function addStory() {
    setInvitation((previous) => {
      if (previous.loveStory.length >= 3) {
        return previous;
      }

      return {
        ...previous,
        loveStory: [
          ...previous.loveStory,
          {
            id: Date.now(),
            title: "",
            date: "",
            description: "",
          },
        ],
      };
    });
  }

  function removeStory(id) {
    setInvitation((previous) => {
      if (previous.loveStory.length <= 1) {
        return previous;
      }

      return {
        ...previous,
        loveStory: previous.loveStory.filter((story) => story.id !== id),
      };
    });
  }

  const selectedTemplate = availableTemplates.find((template) => template.slug === invitation.templateSlug)
    || (currentTemplate?.slug === invitation.templateSlug ? currentTemplate : null);
  const design = { ...defaultTemplateDesign, ...selectedTemplate?.design, ...invitation.design };
  const { couple, event, cover, gift, parents, loveStory } = invitation;

  if (loadingInvitation) {
    return <DashboardLayout title="Editor Undangan"><p className="p-8">Memuat undangan dari server...</p></DashboardLayout>;
  }

  if (!invitation.invitationId) {
    return (
      <DashboardLayout title="Editor Undangan">
        <div className="p-8">
          <p role="alert">{saveError || "Undangan belum tersedia dari server."}</p>
          <Link className="mt-4 inline-flex text-sm font-semibold text-dahlia-rose" to="/design">Pilih template</Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Editor Undangan">
      <main className="studio-page bg-dahlia-cream p-4 md:p-8">
        <div className="editor-heading">
          <span>DAHLIA STUDIO · PERSONAL EDITION</span>
          <h1>Rancang setiap detailnya.</h1>
          <p>Atur tema, isi undangan, dan lihat hasilnya secara langsung.</p>
        </div>

        <div className="editor-layout">
          <section className="editor-form">
            <nav className="studio-tabs" aria-label="Bagian editor undangan">
              {[
                { id: "theme", label: "Tema", icon: "✦" },
                { id: "couple", label: "Mempelai", icon: "♡" },
                { id: "event", label: "Acara", icon: "⌖" },
                { id: "media", label: "Galeri", icon: "▧" },
                { id: "story", label: "Cerita", icon: "⌁" },
                { id: "gift", label: "Hadiah", icon: "♧" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={activePanel === item.id ? "active" : ""}
                  aria-pressed={activePanel === item.id}
                  onClick={() => setActivePanel(item.id)}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </nav>
            <div className="editor-section" data-studio-panel="couple" hidden={activePanel !== "couple"}>
              <h2>01. Informasi Mempelai</h2>

              <label>
                Nama Mempelai Pria
                <input
                  value={couple.groomName}
                  onChange={(e) =>
                    handleChange("couple", "groomName", e.target.value)
                  }
                  placeholder="Nama mempelai pria"
                />
              </label>

              <label>
                Nama Mempelai Wanita
                <input
                  value={couple.brideName}
                  onChange={(e) =>
                    handleChange("couple", "brideName", e.target.value)
                  }
                  placeholder="Nama mempelai wanita"
                />
              </label>

              <label>
                Ayat atau kutipan pembuka (opsional)
                <textarea
                  value={invitation.openingQuote || ""}
                  onChange={(e) => setInvitation((previous) => ({ ...previous, openingQuote: e.target.value }))}
                  placeholder="Tulis kutipan pembuka untuk undangan"
                  rows={3}
                />
              </label>
            </div>

            <div className="editor-section" data-studio-panel="event" hidden={activePanel !== "event"}>
              <h2>02. Detail Acara</h2>

              <label>
                Tanggal Acara
                <input
                  type="date"
                  value={event.date}
                  onChange={(e) =>
                    handleChange("event", "date", e.target.value)
                  }
                />
              </label>

              <label>
                Waktu Acara
                <input
                  type="time"
                  value={event.time}
                  onChange={(e) =>
                    handleChange("event", "time", e.target.value)
                  }
                />
              </label>

              <label>
                Nama Tempat
                <input
                  value={event.venue}
                  onChange={(e) =>
                    handleChange("event", "venue", e.target.value)
                  }
                  placeholder="Nama gedung atau lokasi"
                />
              </label>

              <label>
                Alamat Acara
                <textarea
                  value={event.address}
                  onChange={(e) =>
                    handleChange("event", "address", e.target.value)
                  }
                  placeholder="Alamat lengkap acara"
                  rows={3}
                />
              </label>

              <label>
                Tautan lokasi Google Maps (opsional)
                <input
                  type="url"
                  value={event.mapsUrl || ""}
                  onChange={(e) =>
                    handleChange("event", "mapsUrl", e.target.value)
                  }
                  placeholder="https://maps.google.com/..."
                />
              </label>

              {[
                { key: "akad", label: "Detail Akad Nikah" },
                { key: "resepsi", label: "Detail Resepsi" },
              ].map(({ key, label }) => (
                <fieldset key={key} className="studio-event-details">
                  <legend>{label}</legend>
                  {[
                    { field: "date", label: "Tanggal", type: "date" },
                    { field: "time", label: "Waktu", type: "time" },
                    { field: "venue", label: "Nama tempat", type: "text" },
                    { field: "address", label: "Alamat", type: "textarea" },
                    { field: "mapsUrl", label: "Tautan Google Maps", type: "url" },
                  ].map(({ field, label: fieldLabel, type }) => (
                    <label key={field}>
                      {fieldLabel}
                      {type === "textarea" ? (
                        <textarea
                          rows={2}
                          value={event[key]?.[field] || ""}
                          onChange={(e) => handleEventDetailChange(key, field, e.target.value)}
                        />
                      ) : (
                        <input
                          type={type}
                          value={event[key]?.[field] || ""}
                          onChange={(e) => handleEventDetailChange(key, field, e.target.value)}
                          placeholder={field === "mapsUrl" ? "https://maps.google.com/..." : undefined}
                        />
                      )}
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>

            <div className="editor-section" data-studio-panel="theme" hidden={activePanel !== "theme"}>
              <h2>03. Tema dan Sampul</h2>

              <div className="studio-field">
                <div className="studio-field-heading">
                  <strong>Pilih preset desain</strong>
                  <span>{availableTemplates.length} tema</span>
                </div>
                <div className="template-preset-grid">
                  {availableTemplates.map((template) => {
                    const isSelected = invitation.templateSlug === template.slug;
                    const colors = template.design || {};
                    return (
                      <button
                        type="button"
                        key={template.slug}
                        className={`template-preset-card ${isSelected ? "active" : ""}`}
                        aria-pressed={isSelected}
                        onClick={() =>
                          {
                            setCurrentTemplate(template);
                            setInvitation((previous) => ({
                              ...previous,
                              templateSlug: template.slug,
                              design: { ...defaultTemplateDesign, ...template.design },
                            }));
                          }
                        }
                      >
                        <span
                          className={`template-preset-art template-preset-${template.style || "floral"}`}
                          style={{
                            backgroundColor: colors.backgroundColor || "#fff8f5",
                            borderColor: colors.frameColor || "#c5a77d",
                          }}
                        >
                          <span className="template-preset-monogram">
                            {template.name?.slice(0, 1) || "D"}
                          </span>
                          <span className="template-preset-art-names">THE WEDDING</span>
                          <span className="template-preset-art-heart">&</span>
                        </span>
                        <span className="template-preset-meta">
                          <strong>{template.name}</strong>
                          <small>{template.category || template.style || "Custom theme"}</small>
                        </span>
                        {isSelected && <span className="template-preset-check">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label>
                Nama Tamu Default
                <input
                  value={cover.guestName}
                  onChange={(e) =>
                    handleChange("cover", "guestName", e.target.value)
                  }
                  placeholder="Contoh: Bapak Ahmad"
                />
              </label>

              <label>
                Foto Cover
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleImageUpload(e, "cover", "imageData", 1400)
                  }
                />
              </label>
              {cover.imageData && (
                <button
                  type="button"
                  className="story-delete"
                  onClick={() => handleChange("cover", "imageData", "")}
                >
                  Hapus Foto Cover
                </button>
              )}

              <label>
                URL Musik Latar
                <input
                  value={cover.musicUrl}
                  onChange={(e) =>
                    handleChange("cover", "musicUrl", e.target.value)
                  }
                  placeholder="URL file musik"
                />
              </label>
            </div>

            <div className="editor-section" data-studio-panel="theme" hidden={activePanel !== "theme"}>
              <h2>04. Kustomisasi Desain</h2>
              <p>Sesuaikan tampilan undangan dengan selera kamu.</p>

              <label>
                Warna Utama
                <input
                  type="color"
                  value={design.primaryColor}
                  onChange={(e) =>
                    handleChange("design", "primaryColor", e.target.value)
                  }
                />
              </label>

              <label>
                Warna Latar
                <input
                  type="color"
                  value={design.backgroundColor}
                  onChange={(e) =>
                    handleChange("design", "backgroundColor", e.target.value)
                  }
                />
              </label>

              <label>
                Warna Teks
                <input
                  type="color"
                  value={design.textColor}
                  onChange={(e) =>
                    handleChange("design", "textColor", e.target.value)
                  }
                />
              </label>

              <label>
                Font Judul
                <select
                  value={design.headingFont}
                  onChange={(e) =>
                    handleChange("design", "headingFont", e.target.value)
                  }
                >
                  <option value="Playfair Display">Playfair Display</option>
                  <option value="Cormorant Garamond">Cormorant Garamond</option>
                  <option value="Lora">Lora</option>
                </select>
              </label>

              <label>
                Font Isi
                <select
                  value={design.bodyFont}
                  onChange={(e) =>
                    handleChange("design", "bodyFont", e.target.value)
                  }
                >
                  <option value="DM Sans">DM Sans</option>
                  <option value="Lato">Lato</option>
                  <option value="Open Sans">Open Sans</option>
                </select>
              </label>

              <label>
                Warna Frame
                <input
                  type="color"
                  value={design.frameColor}
                  onChange={(e) => handleChange("design", "frameColor", e.target.value)}
                />
              </label>

              <label>
                Gaya Frame
                <select
                  value={design.frameStyle}
                  onChange={(e) => handleChange("design", "frameStyle", e.target.value)}
                >
                  <option value="double">Garis ganda</option>
                  <option value="single">Garis tunggal</option>
                  <option value="rounded">Sudut membulat</option>
                  <option value="none">Tanpa frame</option>
                </select>
              </label>

              <label className="flex-row items-center">
                <input
                  type="checkbox"
                  checked={design.ornaments !== false}
                  onChange={(e) => handleChange("design", "ornaments", e.target.checked)}
                />
                Tampilkan ornamen floral
              </label>

              <label>
                Posisi foto cover horizontal
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={design.coverPositionX ?? 50}
                  onChange={(e) => handleChange("design", "coverPositionX", Number(e.target.value))}
                />
              </label>
              <label>
                Posisi foto cover vertikal
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={design.coverPositionY ?? 50}
                  onChange={(e) => handleChange("design", "coverPositionY", Number(e.target.value))}
                />
              </label>
              <label>
                Rotasi foto cover
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={design.coverRotation ?? 0}
                  onChange={(e) => handleChange("design", "coverRotation", Number(e.target.value))}
                />
              </label>
              <label>
                Posisi ornamen floral
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={design.ornamentOffset ?? 0}
                  onChange={(e) => handleChange("design", "ornamentOffset", Number(e.target.value))}
                />
              </label>
              {templateError && <p role="alert" className="text-sm text-red-700">{templateError}</p>}
            </div>

            <div className="editor-section" data-studio-panel="gift" hidden={activePanel !== "gift"}>
              <h2>04. Digital Gift</h2>

              <label>
                Nama Bank
                <input
                  value={gift.bankName}
                  onChange={(e) =>
                    handleChange("gift", "bankName", e.target.value)
                  }
                  placeholder="Contoh: BCA"
                />
              </label>

              <label>
                Nomor Rekening
                <input
                  value={gift.accountNumber}
                  onChange={(e) =>
                    handleChange("gift", "accountNumber", e.target.value)
                  }
                  placeholder="Nomor rekening"
                />
              </label>

              <label>
                Atas Nama
                <input
                  value={gift.accountHolder}
                  onChange={(e) =>
                    handleChange("gift", "accountHolder", e.target.value)
                  }
                  placeholder="Nama pemilik rekening"
                />
              </label>
              <label>
                Gambar QRIS
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleImageUpload(e, "gift", "qrisImage", 1000)
                  }
                />
              </label>
              {gift.qrisImage && (
                <button
                  type="button"
                  className="story-delete"
                  onClick={() => handleChange("gift", "qrisImage", "")}
                >
                  Hapus QRIS
                </button>
              )}
            </div>

            <div className="editor-section" data-studio-panel="media" hidden={activePanel !== "media"}>
              <h2>Galeri Foto</h2>
              <p>{invitation.gallery.length}/12 foto</p>
              <label>
                Tambahkan foto galeri
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={invitation.gallery.length >= 12}
                  onChange={(e) => {
                    Array.from(e.target.files || [])
                      .slice(0, 12 - invitation.gallery.length)
                      .forEach((file) => {
                        handleImageUpload(
                          { target: { files: [file], value: "" } },
                          "gallery",
                          "",
                          1200,
                        );
                      });
                    e.target.value = "";
                  }}
                />
              </label>
              <div className="editor-gallery-list">
                {invitation.gallery.map((image, index) => (
                  <div key={image.id}>
                    <img src={image.imageData} alt={`Galeri ${index + 1}`} />
                    <input
                      value={image.caption || ""}
                      onChange={(e) =>
                        setInvitation((previous) => ({
                          ...previous,
                          gallery: previous.gallery.map((item) =>
                            item.id === image.id
                              ? { ...item, caption: e.target.value }
                              : item,
                          ),
                        }))
                      }
                      placeholder="Caption foto"
                      aria-label={`Caption foto ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(image.id)}
                    >
                      Hapus foto {index + 1}
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="editor-section" data-studio-panel="couple" hidden={activePanel !== "couple"}>
              <h2>05. Informasi Orang Tua</h2>

              <label>
                Ayah Mempelai Pria
                <input
                  value={parents.groomFather}
                  onChange={(e) =>
                    handleChange("parents", "groomFather", e.target.value)
                  }
                  placeholder="Nama ayah"
                />
              </label>

              <label>
                Ibu Mempelai Pria
                <input
                  value={parents.groomMother}
                  onChange={(e) =>
                    handleChange("parents", "groomMother", e.target.value)
                  }
                  placeholder="Nama ibu"
                />
              </label>

              <label>
                Ayah Mempelai Wanita
                <input
                  value={parents.brideFather}
                  onChange={(e) =>
                    handleChange("parents", "brideFather", e.target.value)
                  }
                  placeholder="Nama ayah"
                />
              </label>

              <label>
                Ibu Mempelai Wanita
                <input
                  value={parents.brideMother}
                  onChange={(e) =>
                    handleChange("parents", "brideMother", e.target.value)
                  }
                  placeholder="Nama ibu"
                />
              </label>
            </div>
            <div className="editor-section" data-studio-panel="story" hidden={activePanel !== "story"}>
              <div className="story-heading">
                <div>
                  <h2>06. Kisah Cinta</h2>
                  <p>{loveStory.length}/3 cerita digunakan</p>
                </div>

                <span className="story-limit">MAX 3</span>
              </div>

              {loveStory.map((story, index) => (
                <div className="story-item" key={story.id}>
                  <div className="story-item-heading">
                    <strong>Story {index + 1}</strong>

                    {loveStory.length > 1 && (
                      <button
                        type="button"
                        className="story-delete"
                        onClick={() => removeStory(story.id)}
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  <label>
                    Judul Cerita
                    <input
                      value={story.title}
                      onChange={(e) =>
                        handleStoryChange(story.id, "title", e.target.value)
                      }
                      placeholder="Contoh: Awal Pertemuan"
                    />
                  </label>

                  <label>
                    Tanggal Cerita
                    <input
                      type="date"
                      value={story.date}
                      onChange={(e) =>
                        handleStoryChange(story.id, "date", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Deskripsi Cerita
                    <textarea
                      rows={4}
                      value={story.description}
                      onChange={(e) =>
                        handleStoryChange(
                          story.id,
                          "description",
                          e.target.value,
                        )
                      }
                      placeholder="Ceritakan perjalanan hubungan kalian..."
                    />
                  </label>
                </div>
              ))}

              <button
                type="button"
                className="story-add-button"
                onClick={addStory}
                disabled={loveStory.length >= 3}
              >
                {loveStory.length >= 3
                  ? "Maksimal 3 Cerita"
                  : "+ Tambah Cerita"}
              </button>
            </div>
          </section>

          <aside className="editor-preview">
            <div className="preview-heading">
              <span>LIVE PREVIEW</span>
              <span className="preview-status">DRAFT</span>
            </div>

            <InvitationPageContent
              invitation={invitation}
              guestName={cover.guestName}
              preview
              templateOverride={selectedTemplate}
            />

            <button
              type="button"
              className="editor-save-button"
              onClick={saveInvitation}
            >
              {saved ? "Undangan Tersimpan" : "Simpan Undangan"}
            </button>
            {saveError && (
              <p className="editor-save-error" role="alert">
                {saveError}
              </p>
            )}
            <div className="editor-publish-actions">
              <Link
                to={`/i/${invitation.slug}?to=Nama%20Tamu&preview=1`}
                target="_blank"
              >
                Preview penuh
              </Link>
              <button
                type="button"
                onClick={() => setPublished(!invitation.published)}
              >
                {invitation.published
                  ? "Nonaktifkan Undangan"
                  : "Terbitkan Undangan"}
              </button>
            </div>
            <p className="editor-publish-status">
              Status: {invitation.published ? "Terbit" : "Draft"}
              {invitation.published && (
                <Link
                  to={`/i/${invitation.slug}?to=Nama%20Tamu`}
                  target="_blank"
                >
                  Buka link publik
                </Link>
              )}
            </p>
          </aside>
        </div>
      </main>
    </DashboardLayout>
  );
}

export default Editor;
