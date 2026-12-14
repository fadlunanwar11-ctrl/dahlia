import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, LayoutDashboard, LogOut, Pencil, Users, MonitorSmartphone } from "lucide-react";

function DashboardLayout({ children, title }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [account] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-account"));
    } catch {
      return null;
    }
  });
  const invitationSlug = (() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-invitation"))?.slug || "undangan-kami";
    } catch {
      return "undangan-kami";
    }
  })();

  function logout() {
    localStorage.removeItem("dahlia-account");
    localStorage.removeItem("dahlia-token");
    navigate("/");
  }

  const menu = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/editor", label: "Editor Undangan", icon: Pencil },
    { to: "/guests", label: "Daftar Tamu", icon: Users },
    { to: "/preview", label: "Preview", icon: MonitorSmartphone },
  ];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="z-40 border-b border-dahlia-rose/10 bg-[#5b4948] px-4 py-3 text-white lg:flex lg:h-screen lg:flex-col lg:border-r lg:border-b-0 lg:px-5 lg:py-6 lg:sticky lg:top-0">
        <Link to="/" className="hidden text-3xl font-bold lg:block">dahlia<span className="text-dahlia-gold">.</span></Link>
        <Link to="/" className="mb-2 block text-center text-lg font-bold lg:hidden">dahlia<span className="text-dahlia-gold">.</span></Link>

        <nav className="grid grid-cols-4 gap-1 lg:mt-10 lg:block lg:space-y-2" aria-label="Dashboard navigation">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-2 text-center text-[10px] lg:flex-row lg:gap-3 lg:px-4 lg:py-3 lg:text-left lg:text-sm ${active ? "bg-white/15 text-white" : "text-white/65 hover:bg-white/10"}`} to={item.to} key={item.to}>
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-bottom hidden lg:block">
          <Link to={`/i/${invitationSlug}?to=Nama%20Tamu&preview=1`} target="_blank" className="dashboard-preview-link">
            <ExternalLink size={17} />
            Lihat Undangan
          </Link>
          <button type="button" onClick={logout}>
            <LogOut size={17} />
            Keluar
          </button>
          <div className="dashboard-user">
            <span>{account?.name?.charAt(0).toUpperCase() || "D"}</span>
            <div><strong>{account?.name || "Pengguna"}</strong><small>{account?.email || ""}</small></div>
          </div>
        </div>
      </aside>

      <main className="dashboard-content">
        {title && <h1 className="dashboard-mobile-title lg:hidden">{title}</h1>}
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
