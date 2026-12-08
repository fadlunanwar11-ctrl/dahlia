import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, LayoutDashboard, LogOut, Pencil, Users, MonitorSmartphone } from "lucide-react";
import "./DashboardLayout.css";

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
    navigate("/");
  }

  const menu = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/editor", label: "Editor Undangan", icon: Pencil },
    { to: "/guests", label: "Daftar Tamu", icon: Users },
    { to: "/preview", label: "Preview", icon: MonitorSmartphone },
  ];

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">dahlia<span>.</span></Link>

        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link className={active ? "active" : ""} to={item.to} key={item.to}>
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-bottom">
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
        {title && <h1 className="dashboard-mobile-title">{title}</h1>}
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
