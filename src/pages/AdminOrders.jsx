import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { apiRequest } from "../lib/api";

const paymentLabel = { PENDING: "Belum dibayar", SUBMITTED: "Menunggu verifikasi", PAID: "Lunas", REJECTED: "Ditolak" };
export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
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

  async function verify(order, status) {
    const prompt = status === "PAID"
      ? "Pastikan dana Rp" + Number(order.total).toLocaleString("id-ID") + " benar-benar masuk ke rekening Dahlia. Tandai lunas?"
      : "Tolak konfirmasi pembayaran ini?";
    if (!window.confirm(prompt)) return;
    setBusyId(order.id); setError(""); setNotice("");
    try {
      await apiRequest("/orders/" + order.id + "/payment-status", {
        method: "PATCH", auth: true,
        body: { status, adminNote: status === "REJECTED" ? "Periksa kembali referensi transfer dan kirim konfirmasi ulang." : "" },
      });
      setNotice(status === "PAID" ? "Pembayaran diverifikasi. Pelanggan sekarang dapat menerbitkan undangan." : "Konfirmasi ditolak.");
      await loadOrders();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusyId(""); }
  }

  return <section className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><span className="text-[10px] font-bold uppercase tracking-[.22em] text-[#a76d72]">Sales workspace</span><h1 className="mt-2 font-serif text-3xl text-[#514240]">Pesanan & Pembayaran</h1><p className="mt-2 text-sm text-[#887875]">Periksa konfirmasi transfer dan verifikasi pembayaran pelanggan.</p></div><button type="button" onClick={loadOrders} className="inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2.5 text-sm"><RefreshCw size={15}/> Muat ulang</button></header>
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
    <div className="overflow-hidden rounded-2xl border border-[#eee1dc] bg-white">
      {loading ? <p className="p-6 text-sm">Memuat pesanan...</p> : orders.length === 0 ? <p className="p-8 text-center text-sm">Belum ada pesanan masuk.</p> : <div className="divide-y divide-[#f0e6e1]">
        {orders.map((order) => <article key={order.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><strong className="text-sm">{order.orderNumber}</strong><span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-bold">{paymentLabel[order.paymentStatus]}</span></div><p className="mt-2 text-sm font-semibold">{order.customerName} · {order.template?.name}</p><p className="mt-1 text-xs text-[#887875]">{order.email} · {order.whatsapp}</p><p className="mt-2 text-sm font-bold text-[#a76d72]">Rp{Number(order.total).toLocaleString("id-ID")}</p>{order.paymentReference && <p className="mt-2 text-xs">Referensi: <strong>{order.paymentReference}</strong></p>}{order.paymentNote && <p className="mt-1 text-xs text-[#887875]">Catatan: {order.paymentNote}</p>}{order.invitation && <p className="mt-1 text-xs text-[#887875]">Undangan: /i/{order.invitation.slug} · {order.invitation.published ? "Terbit" : "Draft"}</p>}</div>
          {order.paymentStatus === "SUBMITTED" && <div className="flex flex-wrap gap-2"><button type="button" disabled={busyId === order.id} onClick={() => verify(order, "PAID")} className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"><CheckCircle2 size={15}/> Verifikasi lunas</button><button type="button" disabled={busyId === order.id} onClick={() => verify(order, "REJECTED")} className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700 disabled:opacity-50"><XCircle size={15}/> Tolak</button></div>}
        </article>)}
      </div>}
    </div>
  </section>;
}
