import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { apiRequest } from "../lib/api";

function ProtectedRoute({ children, requireAdmin = false }) {
  const location = useLocation();
  const [status, setStatus] = useState(() =>
    localStorage.getItem("dahlia-token") ? "checking" : "guest"
  );
  const [account, setAccount] = useState(null);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("dahlia-token");

    if (!token) return () => { active = false; };

    apiRequest("/auth/me", { auth: true })
      .then(({ user }) => {
        if (!active) return;
        try {
          localStorage.setItem("dahlia-account", JSON.stringify(user));
        } catch (storageError) {
          console.warn("Cache profil dilewati; sesi tetap diverifikasi dari server.", storageError);
        }
        setAccount(user);
        setStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem("dahlia-token");
        localStorage.removeItem("dahlia-account");
        setStatus("guest");
      });

    return () => { active = false; };
  }, []);

  if (status === "checking") {
    return (
      <main className="grid min-h-screen place-items-center bg-dahlia-cream">
        <p className="text-sm text-[#927f7b]">Memeriksa sesi akun...</p>
      </main>
    );
  }

  if (status === "guest") {
    return <Navigate to="/account" replace state={{ from: location.pathname }} />;
  }

  if (requireAdmin && account?.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
