import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Check, Send } from "lucide-react";
import InvitationPageContent from "../components/InvitationPageContent";
import { apiRequest } from "../lib/api";

function PublicInvitation() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const guestName = searchParams.get("to") || "Tamu Undangan";
  const guestToken = searchParams.get("guest") || "";
  const previewMode = searchParams.get("preview") === "1";
  const previewInvitationId = searchParams.get("invitationId");
  const [isOpen, setIsOpen] = useState(previewMode);
  const audioRef = useRef(null);
  const [audioError, setAudioError] = useState("");
  const [loadingInvitation, setLoadingInvitation] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [savedInvitation, setSavedInvitation] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-invitation")) || null;
    } catch {
      return null;
    }
  });
  const [wishes, setWishes] = useState([]);
  const [attendingGuestCount, setAttendingGuestCount] = useState(0);
  const [name, setName] = useState(guestName);
  const [attendance, setAttendance] = useState("Ya, hadir");
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel("dahlia-rsvp");
    channel.onmessage = ({ data }) => {
      setWishes((previous) => [data, ...previous]);
      if (data?.attendance === "ATTENDING" || data?.attendance === "Ya, hadir") {
        setAttendingGuestCount((previous) => previous + (Number(data.guestCount) || 1));
      }
    };
    return () => channel.close();
  }, []);

  useEffect(() => () => audioRef.current?.pause(), []);

  useEffect(() => {
    let active = true;
    if (previewMode) return () => { active = false; };
    apiRequest(`/rsvp/${encodeURIComponent(slug)}`, { auth: false })
      .then(({ rsvps = [], summary = [] }) => {
        if (!active) return;
        setWishes(rsvps.map((item) => ({
          ...item,
          attendance: item.attendance === "ATTENDING" ? "Ya, hadir"
            : item.attendance === "NOT_ATTENDING" ? "Maaf, belum bisa hadir" : "Masih belum yakin",
        })));
        const attendingSummary = summary.find((item) => item.attendance === "ATTENDING");
        setAttendingGuestCount(attendingSummary?._sum?.guestCount || 0);
      })
      .catch(() => { if (active) setWishes([]); });
    return () => { active = false; };
  }, [slug, previewMode]);

  useEffect(() => {
    let active = true;
    const cachedInvitationId = (() => {
      try {
        return JSON.parse(localStorage.getItem("dahlia-invitation"))?.invitationId || null;
      } catch {
        return null;
      }
    })();
    const invitationId = previewMode ? previewInvitationId || cachedInvitationId : null;
    const invitationRequest = invitationId
      ? apiRequest(`/invitations/${encodeURIComponent(invitationId)}`, { auth: true })
      : apiRequest(`/invitations/public/${encodeURIComponent(slug)}`, { auth: false });
    invitationRequest
      .then(({ invitation: remote }) => {
        if (!active) return;
        setSavedInvitation({
          ...remote.data,
          id: remote.id,
          invitationId: remote.id,
          slug: remote.slug,
          templateSlug: remote.template?.slug || remote.data?.templateSlug,
          published: remote.published,
          template: remote.template,
        });
        setLoadError("");
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
        setSavedInvitation(null);
      })
      .finally(() => { if (active) setLoadingInvitation(false); });
    return () => { active = false; };
  }, [slug, previewMode, previewInvitationId]);

  useEffect(() => {
    function syncInvitation(event) {
      if (event.key !== "dahlia-invitation" && !event.key?.startsWith("dahlia-invitation-")) return;
      try {
        setSavedInvitation(event.newValue ? JSON.parse(event.newValue) : null);
      } catch {
        setSavedInvitation(null);
      }
    }
    window.addEventListener("storage", syncInvitation);
    return () => window.removeEventListener("storage", syncInvitation);
  }, []);

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel("dahlia-invitation");
    channel.onmessage = ({ data }) => {
      if (data?.invitation) setSavedInvitation(data.invitation);
    };
    const syncCustomEvent = (event) => {
      if (event.detail?.invitation) setSavedInvitation(event.detail.invitation);
    };
    window.addEventListener("dahlia-invitation-updated", syncCustomEvent);
    return () => {
      channel.close();
      window.removeEventListener("dahlia-invitation-updated", syncCustomEvent);
    };
  }, []);

  const invitation = savedInvitation;

  async function submitWish(event) {
    event.preventDefault();
    if (previewMode) return;
    if (!name.trim() || !message.trim()) return;
    try {
      const result = await apiRequest(`/rsvp/${encodeURIComponent(slug)}`, {
        method: "POST",
        auth: false,
        body: {
          name: name.trim(),
          attendance,
          guestCount: attendance === "Ya, hadir" ? Number(guestCount) : 0,
          message: message.trim(),
          guestToken,
        },
      });
      const saved = {
        ...result.rsvp,
        attendance: result.rsvp.attendance === "ATTENDING" ? "Ya, hadir"
          : result.rsvp.attendance === "NOT_ATTENDING" ? "Maaf, belum bisa hadir" : "Masih belum yakin",
      };
      setWishes((previous) => [saved, ...previous]);
      if (saved.attendance === "Ya, hadir") {
        setAttendingGuestCount((previous) => previous + (Number(saved.guestCount) || 1));
      }
      setMessage("");
      setAudioError("");
    } catch (error) {
      setAudioError(error.message || "Ucapan gagal dikirim.");
    }
  }

  function openInvitation() {
    setIsOpen(true);
    if (invitation.cover?.musicUrl) {
      audioRef.current = new Audio(invitation.cover.musicUrl);
      audioRef.current.loop = true;
      audioRef.current.play().catch(() => {
        setAudioError("Musik tidak dapat diputar. Periksa kembali URL musik.");
      });
    }
    window.setTimeout(() => {
      document.getElementById("invitation-opening")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }

  if (loadingInvitation) {
    return <main className="public-draft"><p>Memuat undangan...</p></main>;
  }

  if (!invitation) {
    return <main className="public-draft"><h1>{previewMode ? "Preview tidak tersedia" : "Undangan tidak ditemukan"}</h1><p>{loadError || (previewMode ? "Undangan gagal dimuat dari server." : "Tautan undangan tidak valid.")}</p></main>;
  }

  if (invitation?.published === false && !previewMode) {
    return (
      <main className="public-draft">
        <h1>Undangan belum diterbitkan</h1>
        <p>Silakan hubungi pemilik undangan untuk mendapatkan informasi lebih lanjut.</p>
      </main>
    );
  }

  if (!isOpen && !previewMode) {
    return (
      <main className="public-invitation public-invitation-gate">
        <InvitationPageContent
          invitation={invitation}
          guestName={guestName}
          coverOnly
          showOpenButton
          onOpen={openInvitation}
          templateOverride={invitation.template}
        />
      </main>
    );
  }

  return (
    <main className="public-invitation" id={slug}>
      <audio ref={audioRef} hidden />
      <div id="invitation-details">
        <InvitationPageContent
          invitation={invitation}
          guestName={guestName}
          templateOverride={invitation.template}
          beforeClosing={
            <>
              <section className="public-section public-rsvp">
                <div className="public-section-heading">
                  <span className="public-label">RSVP & UCAPAN</span>
                  <h2>Konfirmasi Kehadiran</h2>
                </div>
                {previewMode && <p className="invitation-preview-note">Mode preview — RSVP tidak dikirim atau disimpan.</p>}
                <form onSubmit={submitWish}>
                  <label>Nama
                    <input disabled={previewMode} value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama Anda" />
                  </label>
                  <label>Konfirmasi
                    <select disabled={previewMode} value={attendance} onChange={(event) => setAttendance(event.target.value)}>
                      <option>Ya, hadir</option>
                      <option>Maaf, belum bisa hadir</option>
                      <option>Masih belum yakin</option>
                    </select>
                  </label>
                  {attendance === "Ya, hadir" && (
                    <label>Jumlah yang hadir
                      <input disabled={previewMode} type="number" min="1" max="10" value={guestCount} onChange={(event) => setGuestCount(event.target.value)} />
                    </label>
                  )}
                  <label>Ucapan & Doa
                    <textarea disabled={previewMode} value={message} onChange={(event) => setMessage(event.target.value)} rows={4} placeholder="Tulis ucapan dan doa terbaik..." />
                  </label>
                  <button type="submit" disabled={previewMode}><Send size={17} /> Kirim Ucapan</button>
                </form>
              </section>

              <section className="public-wishes">
                <h2 className="public-wishes-heading">Ucapan & Doa</h2>
                <div className="public-rsvp-summary">
                  <strong>{previewMode ? 0 : attendingGuestCount}</strong>
                  <span>orang mengonfirmasi hadir</span>
                </div>
                {!previewMode && audioError && <p role="status">{audioError}</p>}
                {!previewMode && wishes.length === 0 && <p className="public-wishes-empty">Belum ada ucapan. Jadilah yang pertama mengirimkan doa.</p>}
                {!previewMode && wishes.map((wish) => (
                  <article key={wish.id}>
                    <div>
                      <strong>{wish.name}</strong>
                      <span>
                        {wish.attendance === "Ya, hadir" && <Check size={12} />}
                        {wish.attendance} {wish.guestCount > 0 ? `· ${wish.guestCount} orang` : ""}
                      </span>
                    </div>
                    <p>{wish.message}</p>
                  </article>
                ))}
              </section>
            </>
          }
        />
      </div>
    </main>
  );
}

export default PublicInvitation;
