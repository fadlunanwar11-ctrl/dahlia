import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Monitor, Smartphone } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { apiRequest } from "../lib/api";

function PreviewPage() {
  const [mode, setMode] = useState("desktop");
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/invitations/mine", { auth: true })
      .then(({ invitations = [] }) => {
        if (!active) return;
        const current = invitations[0];
        if (!current) {
          setError("Undangan belum tersedia. Buat pesanan dari katalog terlebih dahulu.");
          return;
        }
        setInvitation(current);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Undangan gagal dimuat dari server.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const invitationUrl = invitation
    ? `/i/${encodeURIComponent(invitation.slug)}?to=Nama%20Tamu&preview=1&invitationId=${encodeURIComponent(invitation.id)}`
    : "";

  return (
    <DashboardLayout title="Preview Undangan">
      <main className="full-preview-page invitation-preview-workspace">
        <header className="full-preview-heading">
          <div>
            <span>PREVIEW UNDANGAN</span>
            <h1>Tampilan undangan</h1>
          </div>
          <div className="preview-device-switch">
            <button type="button" className={mode === "desktop" ? "active" : ""} onClick={() => setMode("desktop")} aria-label="Preview desktop"><Monitor size={18} /> Desktop</button>
            <button type="button" className={mode === "mobile" ? "active" : ""} onClick={() => setMode("mobile")} aria-label="Preview mobile"><Smartphone size={18} /> Mobile</button>
          </div>
          <Link to="/editor">Kembali ke editor</Link>
        </header>
        {loading ? <p role="status">Memuat preview undangan...</p>
          : error ? <p role="alert">{error}</p>
            : <div className="full-preview-stage">
              <iframe
                className={`full-preview-frame ${mode}`}
                src={invitationUrl}
                title="Preview undangan digital"
              />
            </div>}
      </main>
    </DashboardLayout>
  );
}

export default PreviewPage;
