import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, RefreshCw, XCircle } from "lucide-react";
import { apiRequest, fetchPaymentProof } from "../lib/api";

const paymentLabel = { PENDING: "Belum dibayar", SUBMITTED: "Menunggu verifikasi", PAID: "Lunas", REJECTED: "Ditolak" };
export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [proofUrls, setProofUrls] = useState({});
  const [proofBusyId, setProofBusyId] = useState("");
  const proofUrlsRef = useRef(new Set());
  const loadOrders = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await apiRequest("/orders", { auth: true }); setOrders(result.orders || []); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    let active = true;
    apiRequest("/orders", { auth: true })
      .then((result) => { if (active) setOrders(result.orders || []); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => () => {
    proofUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  async function viewProof(orderId) {
    setProofBusyId(orderId);
    setError("");
    try {
      const blob = await fetchPaymentProof(orderId);
      const url = URL.createObjectURL(blob);
      proofUrlsRef.current.add(url);
      const oldUrl = proofUrls[orderId];
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
        proofUrlsRef.current.delete(oldUrl);
      }
      setProofUrls((previous) => ({ ...previous, [orderId]: url }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setProofBusyId("");
    }
  }

  async function verify(order, status) {
    let adminNote = "";
    if (status === "REJECTED") {
      const reason = window.prompt("Masukkan alasan penolakan agar pelanggan dapat memperbaiki konfirmasi pembayaran:");
      if (reason === null) return;
      adminNote = reason.trim();
      if (!adminNote) {
        setError("Alasan penolakan wajib diisi.");
        return;
      }
    }
    const prompt = status === "PAID"
      ? "Pastikan dana Rp" + Number(order.total).toLocaleString("id-ID") + " benar-benar masuk ke rekening Dahlia. Tandai lunas?"
      : "Tolak konfirmasi pembayaran ini dengan alasan: " + adminNote;
    if (!window.confirm(prompt)) return;
    setBusyId(order.id); setError(""); setNotice("");
    try {
      await apiRequest("/orders/" + order.id + "/payment-status", {
        method: "PATCH", auth: true,
        body: { status, adminNote },
      });
      setNotice(status === "PAID" ? "Pembayaran diverifikasi. Pelanggan sekarang dapat menerbitkan undangan." : "Konfirmasi ditolak.");
      await loadOrders();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusyId(""); }
  }

  return <section className="admin-orders-page space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><span className="text-[10px] font-bold uppercase tracking-[.22em] text-dahlia-rose">Sales workspace</span><h1 className="mt-2 font-serif text-3xl text-dahlia-text">Pesanan & Pembayaran</h1><p className="mt-2 text-sm text-dahlia-muted">Periksa konfirmasi transfer dan verifikasi pembayaran pelanggan.</p></div><button type="button" onClick={loadOrders} className="inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2.5 text-sm"><RefreshCw size={15}/> Muat ulang</button></header>
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
    <div className="overflow-hidden rounded-2xl border border-dahlia-beige bg-white">
      {loading ? <p className="p-6 text-sm">Memuat pesanan...</p> : orders.length === 0 ? <p className="p-8 text-center text-sm">Belum ada pesanan masuk.</p> : <div className="divide-y divide-dahlia-beige">
        {orders.map((order) => <article key={order.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><strong className="text-sm">{order.orderNumber}</strong><span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-bold">{paymentLabel[order.paymentStatus]}</span></div><p className="mt-2 text-sm font-semibold">{order.customerName} · {order.template?.name}</p><p className="mt-1 text-xs text-dahlia-muted">{order.email} · {order.whatsapp}</p><p className="mt-2 text-sm font-bold text-dahlia-rose">Rp{Number(order.total).toLocaleString("id-ID")}</p>{order.paymentReference && <p className="mt-2 text-xs">Referensi: <strong>{order.paymentReference}</strong></p>}{order.paymentNote && <p className="mt-1 text-xs text-dahlia-muted">Catatan: {order.paymentNote}</p>}{order.invitation && <p className="mt-1 text-xs text-dahlia-muted">Undangan: /i/{order.invitation.slug} · {order.invitation.published ? "Terbit" : "Draft"}</p>}
            {order.paymentProofPath && <div className="mt-3"><button type="button" disabled={proofBusyId === order.id} onClick={() => viewProof(order.id)} className="inline-flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-xs font-semibold disabled:opacity-50"><Eye size={14}/>{proofBusyId === order.id ? "Memuat bukti..." : "Lihat bukti pembayaran"}</button>{proofUrls[order.id] && <img src={proofUrls[order.id]} alt={`Bukti pembayaran ${order.orderNumber}`} className="mt-3 max-h-80 max-w-full rounded-xl border border-dahlia-beige object-contain"/>}</div>}
          </div>
          {order.paymentStatus === "SUBMITTED" && <div className="flex flex-wrap gap-2"><button type="button" disabled={busyId === order.id} onClick={() => verify(order, "PAID")} className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"><CheckCircle2 size={15}/> Verifikasi lunas</button><button type="button" disabled={busyId === order.id} onClick={() => verify(order, "REJECTED")} className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700 disabled:opacity-50"><XCircle size={15}/> Tolak</button></div>}
        </article>)}
      </div>}
    </div>
  </section>;
}
