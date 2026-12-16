import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, ShoppingBag, Users, Wallet } from "lucide-react";
import { apiRequest } from "../lib/api";

const paymentLabels = {
  PENDING: "Belum dibayar",
  SUBMITTED: "Menunggu verifikasi",
  PAID: "Lunas",
  REJECTED: "Ditolak",
};

function AdminOverview() {
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerTotal, setCustomerTotal] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function applyDashboard([overview, customerResult]) {
    setSummary(overview.summary);
    setRecentOrders(overview.recentOrders || []);
    setCustomers(customerResult.customers || []);
    setCustomerTotal(customerResult.total || 0);
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const result = await Promise.all([
        apiRequest("/admin/summary", { auth: true }),
        apiRequest("/admin/customers", { auth: true }),
      ]);
      applyDashboard(result);
    } catch (requestError) {
      setError(requestError.message || "Ringkasan admin tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/admin/summary", { auth: true }),
      apiRequest("/admin/customers", { auth: true }),
    ])
      .then(([overview, customerResult]) => {
        if (!active) return;
        setSummary(overview.summary);
        setRecentOrders(overview.recentOrders || []);
        setCustomers(customerResult.customers || []);
        setCustomerTotal(customerResult.total || 0);
      })
      .catch((requestError) => { if (active) setError(requestError.message || "Ringkasan admin tidak dapat dimuat."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const stats = [
    { label: "Pelanggan", value: summary?.customerCount ?? "—", icon: Users },
    { label: "Total pesanan", value: summary?.orderCount ?? "—", icon: ShoppingBag },
    { label: "Menunggu verifikasi", value: summary?.pendingPaymentCount ?? "—", icon: RefreshCw },
    { label: "Pesanan lunas", value: summary?.paidOrderCount ?? "—", icon: ShoppingBag },
    { label: "Total template", value: summary?.templateCount ?? "—", icon: Wallet },
    { label: "Pendapatan terverifikasi", value: summary ? `Rp${Number(summary.revenue).toLocaleString("id-ID")}` : "—", icon: Wallet },
  ];

  return (
    <div className="admin-overview space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-dahlia-rose">Overview</p>
          <h1 className="mt-2 font-serif text-3xl text-dahlia-text">Ringkasan Dahlia</h1>
          <p className="mt-2 text-sm text-dahlia-muted">Pantau pelanggan, transaksi, dan status operasional.</p>
        </div>
        <button type="button" onClick={loadDashboard} disabled={loading} className="inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2.5 text-sm disabled:opacity-60">
          <RefreshCw size={15} /> Muat ulang
        </button>
      </header>

      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6" aria-label="Statistik">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-dahlia-beige bg-white p-5">
            <div className="flex items-center justify-between text-dahlia-muted"><span className="text-xs">{label}</span><Icon size={17} /></div>
            <p className="mt-4 break-words text-xl font-bold text-dahlia-text">{loading ? "…" : value}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <section className="overflow-hidden rounded-2xl border border-dahlia-beige bg-white">
          <div className="flex items-center justify-between border-b border-dahlia-beige p-5">
            <div><h2 className="font-serif text-xl text-dahlia-text">Pesanan terbaru</h2><p className="mt-1 text-xs text-dahlia-muted">Transaksi terbaru pelanggan</p></div>
            <Link to="/admin/orders" className="text-xs font-bold text-dahlia-rose">Semua pesanan</Link>
          </div>
          {loading ? <p className="p-5 text-sm text-dahlia-muted">Memuat pesanan...</p> : recentOrders.length ? (
            <div className="divide-y divide-dahlia-beige">
              {recentOrders.map((order) => (
                <article key={order.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div><p className="text-xs font-bold text-dahlia-rose">{order.orderNumber}</p><p className="mt-1 text-sm font-semibold text-dahlia-text">{order.customerName}</p><p className="mt-1 text-xs text-dahlia-muted">Rp{Number(order.total).toLocaleString("id-ID")}</p></div>
                  <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[10px] font-bold">{paymentLabels[order.paymentStatus] || order.paymentStatus}</span>
                </article>
              ))}
            </div>
          ) : <p className="p-5 text-sm text-dahlia-muted">Belum ada transaksi.</p>}
        </section>

        <section className="overflow-hidden rounded-2xl border border-dahlia-beige bg-white">
          <div className="flex items-center justify-between border-b border-dahlia-beige p-5">
            <div><h2 className="font-serif text-xl text-dahlia-text">Pelanggan</h2><p className="mt-1 text-xs text-dahlia-muted">{customerTotal} akun customer · menampilkan maksimal 100 terbaru</p></div>
            <Users size={18} className="text-dahlia-rose" />
          </div>
          {loading ? <p className="p-5 text-sm text-dahlia-muted">Memuat pelanggan...</p> : customers.length ? (
            <div className="max-h-[420px] divide-y divide-dahlia-beige overflow-auto">
              {customers.map((customer) => (
                <article key={customer.id} className="p-4">
                  <p className="text-sm font-semibold text-dahlia-text">{customer.name}</p>
                  <p className="mt-1 break-all text-xs text-dahlia-muted">{customer.email}</p>
                  <p className="mt-1 text-[11px] text-dahlia-rose">{customer._count.orders} pesanan · Bergabung {new Date(customer.createdAt).toLocaleDateString("id-ID")}</p>
                </article>
              ))}
            </div>
          ) : <p className="p-5 text-sm text-dahlia-muted">Belum ada pelanggan terdaftar.</p>}
        </section>
      </div>
    </div>
  );
}

export default AdminOverview;
