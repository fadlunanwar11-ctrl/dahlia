import { NavLink, Outlet, Link } from "react-router-dom";
import { LayoutDashboard, Palette, ExternalLink, Flower2, ShoppingBag } from "lucide-react";

const navigation = [
  { to: "/admin", label: "Ringkasan", icon: LayoutDashboard, end: true },
  { to: "/admin/templates", label: "Template", icon: Palette },
  { to: "/admin/orders", label: "Pesanan & Pembayaran", icon: ShoppingBag },
];

function AdminLayout() {
  return (
    <div className="admin-layout min-h-screen bg-[#f8f6f3] text-[#332c2b] lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="admin-sidebar border-b border-black/5 bg-[#514241] px-5 py-5 text-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:px-6 lg:py-7">
        <Link to="/" className="inline-flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Flower2 className="text-[#d8b982]" size={23} />
          dahlia<span className="text-[#d8b982]">.</span>
          <span className="ml-1 rounded-full bg-white/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/70">Admin</span>
        </Link>

        <p className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Workspace</p>
        <nav className="mt-3 flex gap-2 lg:flex-col" aria-label="Admin navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                  isActive ? "bg-white text-[#514241] shadow-sm" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-8 border-t border-white/10 pt-5">
          <Link to="/design" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/65 transition-colors hover:bg-white/10 hover:text-white">
            <ExternalLink size={17} />
            Lihat katalog publik
          </Link>
        </div>
        <p className="mt-10 hidden px-3 text-xs leading-6 text-white/40 lg:block">
          Template workspace<br />Kelola identitas desain Dahlia.
        </p>
      </aside>

      <div className="min-w-0">
        <header className="admin-topbar flex items-center justify-between border-b border-black/5 bg-white/80 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dahlia-rose">Dahlia workspace</p>
            <p className="mt-1 text-sm font-semibold">Ringkasan operasional</p>
          </div>
          <Link to="/" className="text-xs font-medium text-dahlia-muted hover:text-dahlia-rose">Kembali ke website</Link>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-5 md:p-8 xl:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
