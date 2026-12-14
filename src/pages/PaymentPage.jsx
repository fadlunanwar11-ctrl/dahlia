import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Copy, Clock3 } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { apiRequest } from "../lib/api";

export default function PaymentPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [instructions, setInstructions] = useState(null);
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/orders/" + orderId, { auth: true }),
      apiRequest("/orders/payment-instructions", { auth: false }),
    ]).then(([orderResult, paymentResult]) => {
      if (!active) return;
      setOrder(orderResult.order);
      setInstructions(paymentResult.instructions);
    }).catch((requestError) => setError(requestError.message))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [orderId]);

  async function submit(event) {
    event.preventDefault();
    setError(""); setMessage(""); setSubmitting(true);
    try {
      const result = await apiRequest("/orders/" + orderId + "/payment-submission", {
        method: "POST", auth: true, body: { reference, note },
      });
      setOrder(result.order);
      setMessage(result.message || "Konfirmasi pembayaran terkirim.");
    } catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  }

  if (loading) return <DashboardLayout title="Pembayaran"><p className="p-8">Memuat pesanan...</p></DashboardLayout>;
  if (!order) return <DashboardLayout title="Pembayaran"><div className="p-8"><p className="text-rose-700">{error || "Pesanan tidak ditemukan."}</p><Link to="/dashboard">Kembali ke dashboard</Link></div></DashboardLayout>;

  const paid = order.paymentStatus === "PAID";
  const submitted = order.paymentStatus === "SUBMITTED";
  return (
    <DashboardLayout title="Pembayaran">
      <main className="min-h-screen bg-[#faf7f4] px-5 py-8 md:px-8">
        <div className="mx-auto max-w-3xl">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-[#887875]"><ArrowLeft size={16}/> Dashboard</Link>
          <section className="mt-6 rounded-3xl border border-[#eee1dc] bg-white p-6 shadow-sm md:p-9">
            <span className="text-[10px] font-bold tracking-[.22em] text-[#a76d72]">DAHLIA CHECKOUT</span>
            <h1 className="mt-2 font-serif text-3xl text-[#514240]">Selesaikan pembayaran</h1>
            <p className="mt-2 text-sm text-[#887875]">Nomor pesanan: <strong>{order.orderNumber}</strong></p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#fbf5f1] p-5">
              <div><p className="text-xs text-[#887875]">Total pembayaran</p><p className="mt-1 text-2xl font-bold text-[#a76d72]">Rp{Number(order.total).toLocaleString("id-ID")}</p><p className="mt-1 text-xs text-[#887875]">{order.template?.name}</p></div>
              <span className="rounded-full bg-stone-100 px-3 py-2 text-[11px] font-bold">{paid ? "LUNAS" : submitted ? "MENUNGGU VERIFIKASI" : order.paymentStatus === "REJECTED" ? "PERLU KONFIRMASI ULANG" : "BELUM DIBAYAR"}</span>
            </div>
            {paid ? <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><div className="flex items-center gap-2 font-bold text-emerald-800"><CheckCircle2 size={20}/> Pembayaran terverifikasi</div><p className="mt-2 text-sm text-emerald-800">Kamu dapat melanjutkan pengeditan undangan.</p><Link to="/editor" className="mt-4 inline-flex rounded-full bg-[#a76d72] px-5 py-3 text-sm font-bold text-white">Buka Dahlia Studio</Link></div>
            : submitted ? <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-2 font-bold text-amber-800"><Clock3 size={19}/> Konfirmasi sedang diperiksa</div><p className="mt-2 text-sm text-amber-800">Referensi: {order.paymentReference}. Admin akan mencocokkan transaksi secara manual.</p></div>
            : <div className="mt-7">
              <h2 className="font-serif text-xl text-[#514240]">Metode pembayaran</h2>
              {instructions?.available ? <div className="mt-4 space-y-3 rounded-2xl border border-[#eee1dc] p-5">
                {instructions.bankName && <div><p className="text-xs text-[#887875]">Transfer bank</p><p className="mt-1 font-bold">{instructions.bankName}</p><p className="mt-1 text-lg font-bold text-[#a76d72]">{instructions.accountNumber} <button type="button" onClick={() => navigator.clipboard?.writeText(instructions.accountNumber)} aria-label="Salin nomor rekening"><Copy size={15}/></button></p><p className="text-sm text-[#887875]">a.n. {instructions.accountName}</p></div>}
                {instructions.qrisImageUrl && <div className="border-t border-[#eee1dc] pt-4"><p className="mb-3 text-xs text-[#887875]">Atau scan QRIS</p><img src={instructions.qrisImageUrl} alt="QRIS pembayaran Dahlia" className="max-h-64 rounded-xl border object-contain"/></div>}
              </div> : <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">Metode pembayaran belum dikonfigurasi. Admin perlu mengisi rekening bank atau URL QRIS di server/.env.</div>}
              {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
              {message && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
              {instructions?.available && <form onSubmit={submit} className="mt-6 space-y-4">
                <label className="block text-sm font-semibold">Nomor referensi transaksi / nama pengirim<input value={reference} onChange={(event) => setReference(event.target.value)} required maxLength={120} placeholder="Nama pengirim atau nomor referensi" className="mt-2 w-full rounded-xl border border-[#e8dcd6] px-4 py-3 text-sm"/></label>
                <label className="block text-sm font-semibold">Catatan (opsional)<textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} rows={3} className="mt-2 w-full rounded-xl border border-[#e8dcd6] px-4 py-3 text-sm"/></label>
                <p className="text-xs leading-5 text-[#887875]">Kirim konfirmasi hanya setelah transfer benar-benar dilakukan. Admin akan mencocokkan transaksi dengan mutasi rekening.</p>
                <button disabled={submitting} className="w-full rounded-full bg-[#a76d72] px-6 py-3.5 text-sm font-bold text-white disabled:opacity-60">{submitting ? "Mengirim..." : "Saya sudah membayar"}</button>
              </form>}
            </div>}
          </section>
        </div>
      </main>
    </DashboardLayout>
  );
}
