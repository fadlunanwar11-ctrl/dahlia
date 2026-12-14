import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Edit3, ExternalLink, LogOut, Users } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import templates from "../data/templates";
import { useEffect } from "react";
import { apiRequest } from "../lib/api";

function Dashboard() {
  const navigate = useNavigate();
  const [account] = useState(() => JSON.parse(localStorage.getItem("dahlia-account")));
  const [invitation, setInvitation] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-invitation")) || null;
    } catch {
      return null;
    }
  });
  const [guests, setGuests] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-guests")) || [];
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
  const templateName = templates.find((template) => template.slug === invitation?.templateSlug)?.name || "Rose Garden";

  useEffect(() => {
    let active = true;
    apiRequest("/invitations/mine", { auth: true })
      .then(async ({ invitations: remote = [] }) => {
        if (!active || !remote.length) return;
        const current = remote[0];
        const normalized = { ...current.data, id: current.id, invitationId: current.id, slug: current.slug, published: current.published, templateSlug: current.template?.slug || current.data?.templateSlug };
        localStorage.setItem("dahlia-invitation", JSON.stringify(normalized));
        setInvitation(normalized);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!invitation?.invitationId) return;
    let active = true;
    Promise.all([
      apiRequest(`/guests/${invitation.invitationId}`, { auth: true }),
      apiRequest(`/rsvp/${encodeURIComponent(invitation.slug)}`, { auth: false }),
    ]).then(([guestResult, rsvpResult]) => {
      if (!active) return;
      setGuests(guestResult.guests || []);
      setWishes((rsvpResult.rsvps || []).map((item) => ({
        ...item,
        attendance: item.attendance === "ATTENDING" ? "Ya, hadir"
          : item.attendance === "NOT_ATTENDING" ? "Maaf, belum bisa hadir" : "Masih belum yakin",
      })));
    }).catch(() => {});
    return () => { active = false; };
  }, [invitation?.invitationId, invitation?.slug]);

  function logout() {
    localStorage.removeItem("dahlia-account");
    navigate("/");
  }

  return (
    <DashboardLayout title="Dashboard">
      <main className="min-h-screen bg-dahlia-cream p-5 md:p-8 lg:p-10">
        <header className="mx-auto flex max-w-6xl items-start justify-between">
          <div>
            <span>DAHLIA DASHBOARD</span>
            <h1>Undangan Saya</h1>
            <p>Halo, {account?.name}. Kelola undangan dan daftar tamu Anda di sini.</p>
          </div>
          <button type="button" onClick={logout}><LogOut size={17} /> Keluar</button>
        </header>

        <section className="mx-auto mt-8 grid max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_18px_50px_rgba(77,55,52,.08)] md:grid-cols-[300px_minmax(0,1fr)]">
          <div className="flex min-h-64 flex-col justify-end bg-[linear-gradient(145deg,#5b4948,#a76d72)] p-7 text-white">
            <span>THE WEDDING OF</span>
            <h2>{invitation?.couple?.groomName || "Adrian"} <i>&</i> {invitation?.couple?.brideName || "Amelia"}</h2>
            <small>
              {invitation?.event?.date
                ? new Date(`${invitation.event.date}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
                : "12 Desember 2027"}
            </small>
          </div>
          <div className="p-7">
            <div className={`dashboard-status ${invitation?.published === false ? "draft" : ""}`}><span></span> {invitation?.published === false ? "Draft" : "Terbit"}</div>
            <h2>Undangan {invitation?.couple?.groomName || "Adrian"} & {invitation?.couple?.brideName || "Amelia"}</h2>
            <p>{templateName} - Undangan pernikahan digital</p>
            <div className="dashboard-stats">
              <div><strong>{guests.length}</strong><span>Tamu</span></div>
              <div><strong>{wishes.length}</strong><span>Ucapan</span></div>
            </div>
            <div className="dashboard-actions">
              <Link to="/editor"><Edit3 size={17} /> Edit Undangan</Link>
              <Link to="/guests"><Users size={17} /> Kelola Tamu</Link>
              <Link to={`/i/${invitation?.slug || "undangan-kami"}?to=Nama%20Tamu${invitation?.published === false ? "&preview=1" : ""}`} target="_blank"><ExternalLink size={17} /> Lihat Undangan</Link>
            </div>
          </div>
        </section>

        <section className="dashboard-shortcuts mx-auto max-w-6xl">
          <Link to="/editor">
            <Edit3 />
            <div><strong>Editor Undangan</strong><span>Lengkapi detail mempelai, acara, cerita, dan hadiah</span></div>
            <ArrowUpRight />
          </Link>
          <Link to="/guests">
            <Users />
            <div><strong>Daftar Tamu</strong><span>Tambah tamu dan bagikan undangan personal</span></div>
            <ArrowUpRight />
          </Link>
        </section>
      </main>
    </DashboardLayout>
  );
}

export default Dashboard;
