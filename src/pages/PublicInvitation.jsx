import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Check, Send } from "lucide-react";
import InvitationPageContent from "../components/InvitationPageContent";
import { apiRequest } from "../lib/api";

const wishesKey = "dahlia-wishes";

function PublicInvitation() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const guestName = searchParams.get("to") || "Tamu Undangan";
  const guestToken = searchParams.get("guest") || "";
  const previewMode = searchParams.get("preview") === "1";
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
  const [wishes, setWishes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(wishesKey)) || [];
    } catch {
      return [];
    }
  });
  const [name, setName] = useState(guestName);
  const [attendance, setAttendance] = useState("Ya, hadir");
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel("dahlia-rsvp");
    channel.onmessage = ({ data }) => setWishes((previous) => [data, ...previous]);
    return () => channel.close();
  }, []);

  useEffect(() => () => audioRef.current?.pause(), []);

  useEffect(() => {
    let active = true;
    apiRequest(`/rsvp/${encodeURIComponent(slug)}`, { auth: false })
      .then(({ rsvps = [] }) => {
        if (!active) return;
        setWishes(rsvps.map((item) => ({
          ...item,
          attendance: item.attendance === "ATTENDING" ? "Ya, hadir"
            : item.attendance === "NOT_ATTENDING" ? "Maaf, belum bisa hadir" : "Masih belum yakin",
        })));
      })
      .catch(() => { if (active) setWishes([]); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    let active = true;
    const cachedInvitationId = (() => {
      try {
        return JSON.parse(localStorage.getItem("dahlia-invitation"))?.invitationId || null;
      } catch {
        return null;
      }
    })();
    const invitationRequest = previewMode && cachedInvitationId
      ? apiRequest(`/invitations/${encodeURIComponent(cachedInvitationId)}`, { auth: true })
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
        });
        setLoadError("");
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
        if (!previewMode) setSavedInvitation(null);
      })
      .finally(() => { if (active) setLoadingInvitation(false); });
    return () => { active = false; };
  }, [slug, previewMode]);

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

  const invitation = savedInvitation || (previewMode ? {
    couple: { groomName: "Adrian", brideName: "Amelia" },
    event: {
      date: "2027-12-12",
      time: "09:00",
      venue: "Gedung Pernikahan",
      address: "Kebumen, Jawa Tengah",
    },
    cover: { guestName: "", musicUrl: "", imageData: "" },
    parents: {},
    loveStory: [],
    gallery: [],
    gift: {},
    published: true,
  } : null);

  async function submitWish(event) {
    event.preventDefault();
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

  if (!invitation && !previewMode) {
    return <main className="public-draft"><h1>Undangan tidak ditemukan</h1><p>{loadError || "Tautan undangan tidak valid."}</p></main>;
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
        />
      </main>
    );
  }

  return (
    <main className="public-invitation" id={slug}>
      <audio ref={audioRef} hidden />
      <div id="invitation-details">
        <InvitationPageContent invitation={invitation} guestName={guestName} />
      </div>

      <section className="public-section public-rsvp">
        <div className="public-section-heading">
          <span className="public-label">RSVP & UCAPAN</span>
          <h2>Konfirmasi Kehadiran</h2>
        </div>
        <form onSubmit={submitWish}>
          <label>Nama
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama Anda" />
          </label>
          <label>Konfirmasi
            <select value={attendance} onChange={(event) => setAttendance(event.target.value)}>
              <option>Ya, hadir</option>
              <option>Maaf, belum bisa hadir</option>
              <option>Masih belum yakin</option>
            </select>
          </label>
          {attendance === "Ya, hadir" && (
            <label>Jumlah yang hadir
              <input type="number" min="1" max="10" value={guestCount} onChange={(event) => setGuestCount(event.target.value)} />
            </label>
          )}
          <label>Ucapan & Doa
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} placeholder="Tulis ucapan dan doa terbaik..." />
          </label>
          <button type="submit"><Send size={17} /> Kirim Ucapan</button>
        </form>
      </section>

      <section className="public-wishes">
        <div className="public-rsvp-summary">
          <strong>{wishes.filter((wish) => wish.attendance === "Ya, hadir").reduce((total, wish) => total + (wish.guestCount || 1), 0)}</strong>
          <span>orang mengonfirmasi hadir</span>
        </div>
        {audioError && <p role="status">{audioError}</p>}
        {wishes.map((wish) => (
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
    </main>
  );
}

export default PublicInvitation;
