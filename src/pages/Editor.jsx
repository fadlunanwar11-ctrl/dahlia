import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import templates from "../data/templates";
import DashboardLayout from "../components/DashboardLayout";
import InvitationPageContent from "../components/InvitationPageContent";
import { readOptimizedImage } from "../utils/imageUpload";
import { apiRequest } from "../lib/api";

const defaultTemplateDesign = {
  primaryColor: "#a76d72",
  backgroundColor: "#fffdfb",
  textColor: "#332c2b",
  headingFont: "Playfair Display",
  bodyFont: "DM Sans",
  frameColor: "#b89b68",
  frameStyle: "double",
  ornaments: true,
};

function readManagedTemplates() {
  try {
    return JSON.parse(localStorage.getItem("dahlia-admin-templates")) || [];
  } catch {
    return [];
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
  const invitationKey = "dahlia-invitation";
  const [invitation, setInvitation] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(invitationKey));
      const defaults = {
        couple: {
          groomName: "Adrian",
          brideName: "Amelia",
        },
        event: {
          date: "2027-12-12",
          time: "09:00",
          venue: "Gedung Pernikahan",
          address: "Kebumen, Jawa Tengah",
          mapsUrl: "",
        },
        cover: {
          guestName: "",
          musicUrl: "",
          imageData: "",
        },

        parents: {
          groomFather: "",
          groomMother: "",
          brideFather: "",
          brideMother: "",
        },

        loveStory: [
          {
            id: 1,
            title: "Awal Pertemuan",
            date: "",
            description: "",
          },
        ],
        gift: {
          bankName: "",
          accountNumber: "",
          accountHolder: "",
          qrisImage: "",
        },
        design: {},
        gallery: [],
        published: false,
        slug: "undangan-kami",
        templateSlug: "rose-garden",
      };
      if (!stored) return defaults;
      return {
        ...defaults,
        ...stored,

        couple: { ...defaults.couple, ...stored.couple },
        event: { ...defaults.event, ...stored.event },
        cover: { ...defaults.cover, ...stored.cover },
        parents: { ...defaults.parents, ...stored.parents },
        gift: { ...defaults.gift, ...stored.gift },
        design: {
          ...defaults.design,
          ...stored.design,
        },
        loveStory: Array.isArray(stored.loveStory)
          ? stored.loveStory.slice(0, 3)
          : defaults.loveStory,
        gallery: Array.isArray(stored.gallery) ? stored.gallery : [],
      };
    } catch {
      return {
        couple: { groomName: "Adrian", brideName: "Amelia" },
        event: {
          date: "2027-12-12",
          time: "09:00",
          venue: "Gedung Pernikahan",
          address: "Kebumen, Jawa Tengah",
          mapsUrl: "",
        },
        cover: { guestName: "", musicUrl: "", imageData: "" },
        parents: {
          groomFather: "",
          groomMother: "",
          brideFather: "",
          brideMother: "",
        },
        loveStory: [
          { id: 1, title: "Awal Pertemuan", date: "", description: "" },
        ],
        gift: {
          bankName: "",
          accountNumber: "",
          accountHolder: "",
          qrisImage: "",
        },
        gallery: [],
        published: false,
        slug: "undangan-kami",
        templateSlug: "rose-garden",
      };
    }
  });
  useEffect(() => {
    let active = true;
    apiRequest("/invitations/mine", { auth: true })
      .then(({ invitations: remote = [] }) => {
        if (!active || !remote.length) return;
        const current = remote[0];
        const normalized = {
          ...current.data,
          id: current.id,
          invitationId: current.id,
          slug: current.slug,
          published: current.published,
          templateSlug: current.template?.slug || current.data?.templateSlug,
        };
        setInvitation(normalized);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const [saved, setSaved] = useState(false);
  const [activePanel, setActivePanel] = useState("theme");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    // Browser storage is only a lightweight cache. Image data stays in React state
    // and is persisted to PostgreSQL when the customer clicks Save.
    const cachedInvitation = {
      ...invitation,
      cover: { ...invitation.cover, imageData: "" },
      gift: { ...invitation.gift, qrisImage: "" },
      gallery: (invitation.gallery || []).map((image) => ({
        ...image,
        imageData: "",
      })),
    };
    try {
      localStorage.setItem(invitationKey, JSON.stringify(cachedInvitation));
    } catch (error) {
      console.warn("Cache undangan tidak dapat diperbarui.", error);
    }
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
  }, [invitation, invitationKey, account?.email]);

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

    // Save a lightweight cache only after the database accepted the full payload.
    const cachedInvitation = {
      ...invitation,
      cover: { ...invitation.cover, imageData: "" },
      gift: { ...invitation.gift, qrisImage: "" },
      gallery: (invitation.gallery || []).map((image) => ({
        ...image,
        imageData: "",
      })),
    };
    try {
      localStorage.setItem(invitationKey, JSON.stringify(cachedInvitation));
    } catch (error) {
      console.warn("Cache browser dilewati; data utama sudah tersimpan di server.", error);
    }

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
      if (section === "gallery") {
        setInvitation((previous) => ({
          ...previous,
          gallery: [
            ...previous.gallery,
            { id: Date.now(), imageData, caption: "" },
          ].slice(0, 12),
        }));
      } else {
        handleChange(section, field, imageData);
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

  const managedTemplates = readManagedTemplates();
  const availableTemplates = [
    ...templates
      .map((template) => managedTemplates.find((item) => item.slug === template.slug) || template)
      .filter((template) => template.status !== "draft"),
    ...managedTemplates.filter(
      (item) =>
        item.status === "published" &&
        !templates.some((template) => template.slug === item.slug),
    ),
  ];
  // Keep an already-selected draft template renderable for an existing invitation,
  // but do not offer it as a new choice in the selector.
  const selectedTemplate =
    managedTemplates.find((template) => template.slug === invitation.templateSlug) ||
    templates.find((template) => template.slug === invitation.templateSlug);
  const design = { ...defaultTemplateDesign, ...selectedTemplate?.design, ...invitation.design };
  const { couple, event, cover, gift, parents, loveStory } = invitation;

  return (
    <DashboardLayout title="Editor Undangan">
      <main className="bg-dahlia-cream p-4 md:p-8">
        <div className="editor-heading">
          <span>DAHLIA STUDIO</span>
          <h1>Rancang undanganmu</h1>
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
              <h2>01. Couple Information</h2>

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
            </div>

            <div className="editor-section" data-studio-panel="event" hidden={activePanel !== "event"}>
              <h2>02. Event Details</h2>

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
            </div>

            <div className="editor-section" data-studio-panel="theme" hidden={activePanel !== "theme"}>
              <h2>03. Cover Settings</h2>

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
                          setInvitation((previous) => ({
                            ...previous,
                            templateSlug: template.slug,
                          }))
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
              <h2>04. Design Customization</h2>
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
              <h2>05. Parents Information</h2>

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
                  <h2>06. Love Story</h2>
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
