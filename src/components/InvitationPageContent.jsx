import { useEffect, useState } from "react";
import { CalendarDays, Clock3, Heart, MapPin } from "lucide-react";
import defaultFloralTop from "../assets/floral_top.png";
import defaultFloralBottom from "../assets/floral_bottom.png";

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

function readManagedTemplate(slug) {
  try {
    const managedTemplates = JSON.parse(localStorage.getItem("dahlia-admin-templates")) || [];
    return managedTemplates.find((template) => template.slug === slug) || null;
  } catch {
    return null;
  }
}

function InvitationPageContent({
  invitation,
  guestName = "Tamu Undangan",
  preview = false,
  coverOnly = false,
  showOpenButton = false,
  onOpen,
  templateOverride = null,
  visualEditor = false,
  onSelectVisualElement,
  onEditVisualText,
  onEditVisualAsset,
  selectedVisualElement = "",
}) {
  const {
    couple = {},
    event = {},
    cover = {},
    parents = {},
    loveStory = [],
    gift = {},
    design: invitationDesign = {},
  } = invitation;
  const managedTemplate = templateOverride || readManagedTemplate(invitation.templateSlug || "rose-garden");
  // Saat merender template manager preview, konfigurasi template yang sedang diedit
  // harus menang atas konfigurasi desain undangan contoh.
  const design = templateOverride
    ? { ...defaultTemplateDesign, ...invitationDesign, ...templateOverride.design }
    : { ...defaultTemplateDesign, ...managedTemplate?.design, ...invitationDesign };
  const templateAssets = managedTemplate?.assets || {};
  const floralTop = templateAssets.floralTop || defaultFloralTop;
  const floralBottom = templateAssets.floralBottom || defaultFloralBottom;
  const coverImage = cover.imageData || templateAssets.cover;
  const [remaining, setRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [giftCopyMessage, setGiftCopyMessage] = useState("");
  const formattedDate = event.date
    ? new Date(`${event.date}T00:00:00`).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Tanggal acara";
  const eventTimestamp = event.date
    ? new Date(`${event.date}T${event.time || "00:00"}:00`).getTime()
    : null;

  useEffect(() => {
    if (!eventTimestamp) return undefined;
    function updateCountdown() {
      const difference = Math.max(0, eventTimestamp - Date.now());
      setRemaining({
        days: Math.floor(difference / 86400000),
        hours: Math.floor((difference / 3600000) % 24),
        minutes: Math.floor((difference / 60000) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    }
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [eventTimestamp]);

  const mapUrl =
    event.mapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(`${event.venue || ""} ${event.address || ""}`)}`;
  const calendarStartDate = eventTimestamp ? new Date(eventTimestamp) : null;
  const calendarEndDate = calendarStartDate
    ? new Date(eventTimestamp + 3600000)
    : null;
  const formatCalendarDate = (date) =>
    date
      ?.toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const calendarDates = calendarStartDate
    ? `${formatCalendarDate(calendarStartDate)}/${formatCalendarDate(calendarEndDate)}`
    : "";
  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Pernikahan ${couple.groomName || ""} & ${couple.brideName || ""}`)}&dates=${calendarDates}&details=${encodeURIComponent(event.venue || "")}&location=${encodeURIComponent(event.address || "")}`;

  async function copyGiftAccount() {
    try {
      await navigator.clipboard.writeText(gift.accountNumber);
      setGiftCopyMessage("Nomor rekening tersalin");
    } catch {
      setGiftCopyMessage("Gagal menyalin nomor rekening");
    }
  }

  return (
    <div
      className={`invitation-page-content template-${invitation.templateSlug || "rose-garden"}${preview ? " is-preview" : ""}${visualEditor ? " visual-editor-active" : ""}`}
      onBlur={visualEditor ? (event) => {
        const editable = event.target.closest("[data-visual-text]");
        if (editable) onEditVisualText?.(editable.dataset.visualText, editable.innerText);
      } : undefined}
      onClick={visualEditor ? (event) => {
        const target = event.target.closest("[data-visual-id]");
        if (target) {
          event.preventDefault();
          onSelectVisualElement?.(target.dataset.visualId);
        }
      } : undefined}
      style={{
        color: design.textColor || "#332c2b",
        backgroundColor: design.backgroundColor || "#fffdfb",
        fontFamily: `"${design.bodyFont || "DM Sans"}", sans-serif`,
        "--inv-primary": design.primaryColor || "#a76d72",
        "--inv-background": design.backgroundColor || "#fffdfb",
        "--inv-text": design.textColor || "#332c2b",
        "--inv-heading-font": `"${design.headingFont || "Playfair Display"}", serif`,
        "--inv-body-font": `"${design.bodyFont || "DM Sans"}", sans-serif`,
        "--inv-frame-color": design.frameColor || "#b89b68",
        "--inv-frame-image": templateAssets.frame ? `url(${JSON.stringify(templateAssets.frame)})` : "none",
        "--inv-frame-style": design.frameStyle === "none" ? "none" : design.frameStyle === "double" ? "double" : "solid",
        "--inv-frame-radius": design.frameStyle === "rounded" ? "28px" : "10px",
        "--inv-ornament-opacity": design.ornaments === false ? 0 : 1,
        "--inv-floral-top": `url(${JSON.stringify(templateAssets.floralTop || defaultFloralTop)})`,
        "--inv-floral-bottom": `url(${JSON.stringify(templateAssets.floralBottom || defaultFloralBottom)})`,
      }}
    >
      <style>{`${Object.entries(managedTemplate?.visualLayout || templateAssets.visualLayout || {}).map(([id, value]) => {
        const selector = ({
          cover: ".invitation-cover-frame",
          opening: ".invitation-opening",
          parents: ".invitation-parents",
          event: ".invitation-event",
          story: ".invitation-story",
          gallery: ".invitation-gallery",
          gift: ".invitation-gift",
        })[id];
        return selector ? `.visual-editor-active ${selector}{transform:translate(${value.x || 0}px,${value.y || 0}px) scale(${value.scale || 1}) rotate(${value.rotate || 0}deg);transform-origin:center;}` : "";
      }).join("\\n")}
.visual-editor-active .invitation-asset-edit{position:relative;display:block;cursor:pointer;}
.visual-editor-active .invitation-asset-edit input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;}
.visual-editor-active .invitation-asset-edit:hover{outline:2px dashed #a76d72;outline-offset:3px;}
.visual-editor-active [data-visual-id]{cursor:pointer;}
.visual-editor-active [data-visual-text]{cursor:text;outline:1px dashed transparent;}
.visual-editor-active [data-visual-text]:hover{outline-color:#c69a9d;background:rgba(255,255,255,.35);}
.visual-editor-active [data-visual-id]:hover{outline:2px dashed #a76d72;outline-offset:4px;}
.visual-editor-active .visual-selected{outline:3px solid #a76d72;outline-offset:5px;}`}</style>
      <section className="invitation-cover">
        <div data-visual-id="cover" className={visualEditor && selectedVisualElement === "cover" ? "invitation-cover-frame visual-selected" : "invitation-cover-frame"}>
          {design.ornaments !== false && (
            <>
              <label className={visualEditor ? "invitation-asset-edit" : ""}><img src={floralTop} className="invitation-floral top-left" alt="" />{visualEditor && <input aria-label="Ganti floral atas" type="file" accept="image/*" onChange={(e) => { const file=e.target.files?.[0]; if(file){const reader=new FileReader();reader.onload=()=>onEditVisualAsset?.("floralTop",reader.result);reader.readAsDataURL(file);} e.target.value=""; }} />}</label>
              <img src={floralTop} className="invitation-floral top-right" alt="" />
              <label className={visualEditor ? "invitation-asset-edit" : ""}><img src={floralBottom} className="invitation-floral bottom-left" alt="" />{visualEditor && <input aria-label="Ganti floral bawah" type="file" accept="image/*" onChange={(e) => { const file=e.target.files?.[0]; if(file){const reader=new FileReader();reader.onload=()=>onEditVisualAsset?.("floralBottom",reader.result);reader.readAsDataURL(file);} e.target.value=""; }} />}</label>
              <img src={floralBottom} className="invitation-floral bottom-right" alt="" />
            </>
          )}
          {coverImage && (
            <label className={visualEditor ? "invitation-asset-edit invitation-cover-asset" : ""}>
              <img src={coverImage} className="invitation-cover-photo" alt="" />
              {visualEditor && <input aria-label="Ganti foto cover" type="file" accept="image/*" onChange={(e) => { const file=e.target.files?.[0]; if(file){const reader=new FileReader();reader.onload=()=>onEditVisualAsset?.("cover",reader.result);reader.readAsDataURL(file);} e.target.value=""; }} />}
            </label>
          )}
          <div className="invitation-cover-content">
            <span className="invitation-cover-eyebrow">
              THE WEDDING INVITATION
            </span>
            <p className="invitation-cover-intro">
              Together with our beloved families
            </p>
            <h1><span data-visual-text="couple.groomName" contentEditable={visualEditor} suppressContentEditableWarning>{couple.groomName || "Mempelai Pria"}</span></h1>
            <Heart className="invitation-cover-heart" size={25} />
            <h1><span data-visual-text="couple.brideName" contentEditable={visualEditor} suppressContentEditableWarning>{couple.brideName || "Mempelai Wanita"}</span></h1>
            <div className="invitation-cover-divider">
              <span>✿</span>
            </div>
            <p className="invitation-cover-date">{formattedDate}</p>
            <p>{event.time || "Waktu acara"}</p>
            <div className="invitation-cover-venue">
              <strong><span data-visual-text="event.venue" contentEditable={visualEditor} suppressContentEditableWarning>{event.venue || "Nama tempat"}</span></strong>
              <span><span data-visual-text="event.address" contentEditable={visualEditor} suppressContentEditableWarning>{event.address || "Alamat acara"}</span></span>
            </div>
            <div className="invitation-cover-guest">
              <span>Dear</span>
              <strong>{guestName || "Tamu Undangan"}</strong>
            </div>
            {showOpenButton && (
              <button
                type="button"
                className="invitation-open-button"
                onClick={onOpen}
              >
                Buka Undangan
              </button>
            )}
          </div>
        </div>
      </section>

      {!coverOnly && (
        <>
          <section
            data-visual-id="opening" className={visualEditor && selectedVisualElement === "opening" ? "invitation-content-section invitation-opening visual-selected" : "invitation-content-section invitation-opening"}
            id="invitation-opening"
          >
            <span className="invitation-section-label">
              UNDANGAN PERNIKAHAN
            </span>
            <h2>Dengan penuh bahagia, kami mengundang Anda</h2>
            <p>
              Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda
              berkenan hadir di hari istimewa kami.
            </p>
          </section>

          {(parents.groomFather ||
            parents.groomMother ||
            parents.brideFather ||
            parents.brideMother) && (
            <section data-visual-id="parents" className={visualEditor && selectedVisualElement === "parents" ? "invitation-content-section invitation-parents visual-selected" : "invitation-content-section invitation-parents"}>
              <span className="invitation-section-label">
                KELUARGA MEMPELAI
              </span>
              <h2>Dengan penuh rasa syukur</h2>
              <div className="invitation-parent-columns">
                <div>
                  <p><span data-visual-text="parents.groomFather" contentEditable={visualEditor} suppressContentEditableWarning>{parents.groomFather || "Nama Ayah"}</span></p>
                  <p><span data-visual-text="parents.groomMother" contentEditable={visualEditor} suppressContentEditableWarning>{parents.groomMother || "Nama Ibu"}</span></p>
                </div>
                <span>&</span>
                <div>
                  <p><span data-visual-text="parents.brideFather" contentEditable={visualEditor} suppressContentEditableWarning>{parents.brideFather || "Nama Ayah"}</span></p>
                  <p><span data-visual-text="parents.brideMother" contentEditable={visualEditor} suppressContentEditableWarning>{parents.brideMother || "Nama Ibu"}</span></p>
                </div>
              </div>
            </section>
          )}

          <section data-visual-id="event" className={visualEditor && selectedVisualElement === "event" ? "invitation-content-section invitation-event visual-selected" : "invitation-content-section invitation-event"}>
            <div className="invitation-countdown">
              <CalendarDays />
              <span>Menuju Hari Bahagia</span>
              <strong>
                {remaining.days} : {String(remaining.hours).padStart(2, "0")} :{" "}
                {String(remaining.minutes).padStart(2, "0")} :{" "}
                {String(remaining.seconds).padStart(2, "0")}
              </strong>
              <small>Hari · Jam · Menit · Detik</small>
            </div>
            <div className="event-info-grid">
              <div className="event-info-item">
                <CalendarDays className="event-info-icon" />
                <span className="event-info-label">Tanggal</span>
                <strong>{formattedDate}</strong>
              </div>
              <div className="event-info-item">
                <Clock3 className="event-info-icon" />
                <span className="event-info-label">Waktu</span>
                <strong>{event.time || "Waktu acara"} WIB</strong>
              </div>
              <div className="event-info-item">
                <MapPin className="event-info-icon" />
                <span className="event-info-label">Lokasi</span>
                <strong>{event.venue || "Nama tempat"}</strong>
                <small>{event.address || "Alamat acara"}</small>
              </div>
            </div>
            <div className="invitation-location-actions">
              <a href={mapUrl} target="_blank" rel="noreferrer">
                Google Maps
              </a>
              <a
                href={`https://waze.com/ul?q=${encodeURIComponent(`${event.venue || ""} ${event.address || ""}`)}&navigate=yes`}
                target="_blank"
                rel="noreferrer"
              >
                Waze
              </a>
              <a href={calendarUrl} target="_blank" rel="noreferrer">
                Simpan ke Google Calendar
              </a>
            </div>
          </section>

          {loveStory.length > 0 && (
            <section data-visual-id="story" className={visualEditor && selectedVisualElement === "story" ? "invitation-content-section invitation-story visual-selected" : "invitation-content-section invitation-story"}>
              <span className="invitation-section-label">OUR LOVE STORY</span>
              <h2>Our Journey</h2>
              {loveStory.map((story, index) => (
                <article key={story.id || index}>
                  <span>0{index + 1}</span>
                  <h3>{story.title || "Judul Cerita"}</h3>
                  {story.date && (
                    <small>
                      {new Date(`${story.date}T00:00:00`).toLocaleDateString(
                        "id-ID",
                        { day: "numeric", month: "long", year: "numeric" },
                      )}
                    </small>
                  )}
                  <p>
                    {story.description ||
                      "Cerita perjalanan pasangan akan tampil di sini."}
                  </p>
                </article>
              ))}
            </section>
          )}

          {Array.isArray(invitation.gallery) &&
            invitation.gallery.length > 0 && (
              <section data-visual-id="gallery" className={visualEditor && selectedVisualElement === "gallery" ? "invitation-content-section invitation-gallery visual-selected" : "invitation-content-section invitation-gallery"}>
                <span className="invitation-section-label">MOMEN KAMI</span>
                <h2>Galeri</h2>
                <div>
                  {invitation.gallery.map((image, index) => (
                    <figure key={image.id || index}>
                      <img
                        src={image.imageData}
                        alt={image.caption || `Foto ${index + 1}`}
                      />
                      {image.caption && (
                        <figcaption>{image.caption}</figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

          {(gift.bankName || gift.accountNumber || gift.accountHolder) && (
            <section data-visual-id="gift" className={visualEditor && selectedVisualElement === "gift" ? "invitation-content-section invitation-gift visual-selected" : "invitation-content-section invitation-gift"}>
              <span className="invitation-section-label">TANDA KASIH</span>
              <h2>Wedding Gift</h2>
              <strong><span data-visual-text="gift.bankName" contentEditable={visualEditor} suppressContentEditableWarning>{gift.bankName || "Nama Bank"}</span></strong>
              <p><span data-visual-text="gift.accountNumber" contentEditable={visualEditor} suppressContentEditableWarning>{gift.accountNumber || "Nomor Rekening"}</span></p>
              <small><span data-visual-text="gift.accountHolder" contentEditable={visualEditor} suppressContentEditableWarning>{gift.accountHolder || "Pemilik Rekening"}</span></small>
              {gift.accountNumber && (
                <button type="button" onClick={copyGiftAccount}>
                  Salin Nomor Rekening
                </button>
              )}
              {giftCopyMessage && (
                <small role="status">{giftCopyMessage}</small>
              )}
              {gift.qrisImage && (
                <img
                  className="invitation-qris"
                  src={gift.qrisImage}
                  alt="QRIS"
                />
              )}
            </section>
          )}
          {!preview && (
            <section className="invitation-content-section invitation-thanks">
              <Heart />
              <p>Terima kasih atas doa dan kehadiran Anda.</p>
              <strong>
                {couple.groomName || "Mempelai Pria"} &{" "}
                {couple.brideName || "Mempelai Wanita"}
              </strong>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default InvitationPageContent;
