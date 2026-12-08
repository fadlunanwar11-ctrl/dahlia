import { useState } from "react";
import { Link } from "react-router-dom";
import { Monitor, Smartphone } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import "./PreviewPage.css";

function PreviewPage() {
  const [mode, setMode] = useState("desktop");
  const invitation = (() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-invitation")) || {};
    } catch {
      return {};
    }
  })();
  const invitationUrl = `/i/${invitation.slug || "undangan-kami"}?to=Nama%20Tamu&preview=1`;

  return (
    <DashboardLayout title="Preview Undangan">
      <main className="full-preview-page">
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
        <div className="full-preview-stage">
          <iframe
            className={`full-preview-frame ${mode}`}
            src={invitationUrl}
            title="Preview undangan digital"
          />
        </div>
      </main>
    </DashboardLayout>
  );
}

export default PreviewPage;
