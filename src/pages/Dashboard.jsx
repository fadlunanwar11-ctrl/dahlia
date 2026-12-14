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
  const [orders, setOrders] = useState([]);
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
    apiRequest("/orders/mine", { auth: true }).then(({ orders: remote = [] }) => { if (active) setOrders(remote); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/invitations/mine", { auth: true })
      .then(async ({ invitations: remote = [] }) => {
        if (!active || !remote.length) return;
        const current = remote[0];
        const normalized = { ...current.data, id: current.id, invitationId: current.id, slug: current.slug, published: current.published, templateSlug: current.template?.slug || current.data?.templateSlug };
        // Keep browser cache small: uploaded images remain in PostgreSQL/API data.
        const cachedInvitation = {
          ...normalized,
          cover: { ...normalized.cover, imageData: "" },
          gift: { ...normalized.gift, qrisImage: "" },
          gallery: (normalized.gallery || []).map((image) => ({
            ...image,
            imageData: "",
          })),
        };
        try {
          localStorage.setItem("dahlia-invitation", JSON.stringify(cachedInvitation));
        } catch (error) {
          console.warn("Cache dashboard dilewati; data utama tetap tersedia di server.", error);
        }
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
    localStorage.removeItem("dahlia-token");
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

        
        <section className="mx-auto mt-8 max-w-6xl rounded-3xl border border-[#eadfd9] bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><span className="text-[10px] font-bold tracking-[.2em] text-[#a76d72]">ORDER HISTORY</span><h2 className="mt-2 font-serif text-2xl text-[#514240]">Pesanan & Pembayaran</h2></div><Link to="/design" className="rounded-full bg-[#a76d72] px-5 py-2.5 text-xs font-bold text-white">Pesan undangan</Link></div>
          {orders.length ? <div className="mt-5 divide-y divide-[#f0e6e1]">{orders.map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div><p className="text-xs font-bold text-[#a76d72]">{order.orderNumber}</p><p className="mt-1 font-semibold text-[#514240]">{order.template?.name || "Undangan Dahlia"}</p><p className="mt-1 text-xs text-[#927f7b]">Rp{Number(order.total).toLocaleString("id-ID")} · {new Date(order.createdAt).toLocaleDateString("id-ID")}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-bold">{order.paymentStatus === "PAID" ? "Lunas" : order.paymentStatus === "SUBMITTED" ? "Menunggu verifikasi" : order.paymentStatus === "REJECTED" ? "Perlu konfirmasi ulang" : "Belum dibayar"}</span>{order.paymentStatus === "PAID" ? <Link to="/editor" className="text-xs font-bold text-[#a76d72]">Edit undangan</Link> : <Link to={"/payment/" + order.id} className="text-xs font-bold text-[#a76d72]">Detail pembayaran</Link>}</div></div>)}</div> : <p className="mt-5 text-sm text-[#927f7b]">Belum ada pesanan. Pilih template untuk memulai undangan pertamamu.</p>}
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
