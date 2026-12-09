import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Copy, Monitor, Smartphone } from "lucide-react";
import InvitationPageContent from "../components/InvitationPageContent";

const PREVIEW_STORAGE_PREFIX = "dahlia-template-preview:";

function readPreview(slug) {
  try {
    const savedDraft = JSON.parse(localStorage.getItem(`${PREVIEW_STORAGE_PREFIX}${slug}`));
    if (!savedDraft?.template) return null;

    // Fallback ke template tersimpan jika snapshot preview memiliki slot aset kosong.
    const savedTemplates = JSON.parse(localStorage.getItem("dahlia-admin-templates")) || [];
    const savedTemplate = savedTemplates.find((item) => item.slug === slug);
    const draftAssets = savedDraft.template.assets || {};
    const savedAssets = savedTemplate?.assets || {};
    const assets = {
      cover: draftAssets.cover || savedAssets.cover || "",
      floralTop: draftAssets.floralTop || savedAssets.floralTop || "",
      floralBottom: draftAssets.floralBottom || savedAssets.floralBottom || "",
      frame: draftAssets.frame || savedAssets.frame || "",
    };

    return {
      ...savedDraft,
      template: { ...savedDraft.template, assets },
      invitation: {
        ...savedDraft.invitation,
        cover: {
          ...savedDraft.invitation?.cover,
          imageData: savedDraft.invitation?.cover?.imageData || assets.cover,
        },
      },
    };
  } catch (error) {
    console.error("Gagal membaca data preview Dahlia.", error);
    return null;
  }
}

function AdminTemplatePreview() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState("desktop");
  const [draft, setDraft] = useState(() => readPreview(slug));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Baca ulang berdasarkan slug setiap kali halaman preview dibuka atau URL berubah.
    setDraft(readPreview(slug));

    function refreshCurrentDraft() {
      setDraft(readPreview(slug));
    }

    function syncStorage(event) {
      const currentKey = `${PREVIEW_STORAGE_PREFIX}${slug}`;
      if (event.key === currentKey) refreshCurrentDraft();
    }

    window.addEventListener("storage", syncStorage);
    window.addEventListener("pageshow", refreshCurrentDraft);
    window.addEventListener("focus", refreshCurrentDraft);

    let channel;
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel("dahlia-template-preview");
      channel.onmessage = (event) => {
        if (event.data?.slug === slug) refreshCurrentDraft();
        else if (event.data?.slug && event.data.slug !== slug) {
          navigate(`/admin/template-preview/${event.data.slug}`, { replace: true });
        }
      };
    }

    return () => {
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener("pageshow", refreshCurrentDraft);
      window.removeEventListener("focus", refreshCurrentDraft);
      channel?.close();
    };
  }, [slug, navigate]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  if (!draft?.template || !draft?.invitation) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8f6f3] p-6 text-center">
        <div className="max-w-md rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#332c2b]">Preview belum tersedia</h1>
          <p className="mt-3 text-sm leading-6 text-[#817774]">Buka Visual Builder dari tab sebelumnya. Draft preview disimpan sementara di browser yang sama.</p>
          <a href="/admin/templates" className="mt-5 inline-flex rounded-xl bg-[#a76d72] px-5 py-3 text-sm font-semibold text-white">Kembali ke Template Manager</a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f3efeb]">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-black/5 bg-white/95 px-4 py-3 backdrop-blur md:px-8">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a76d72]">Dahlia · Template preview</p>
          <h1 className="truncate text-lg font-semibold text-[#332c2b]">{draft.template.name || "Template baru"}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-black/10 bg-[#f8f6f3] p-1">
            <button type="button" onClick={() => setMode("desktop")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${mode === "desktop" ? "bg-white text-[#87545a] shadow-sm" : "text-[#817774]"}`}><Monitor size={14} /> Desktop</button>
            <button type="button" onClick={() => setMode("mobile")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${mode === "mobile" ? "bg-white text-[#87545a] shadow-sm" : "text-[#817774]"}`}><Smartphone size={14} /> Mobile</button>
          </div>
          <button type="button" onClick={copyUrl} className="inline-flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-xs font-semibold text-[#665b57]"><Copy size={14} /> {copied ? "Tersalin" : "Salin URL"}</button>
          <a href={`/admin/templates?edit=${encodeURIComponent(slug)}`} className="inline-flex items-center gap-2 rounded-lg bg-[#a76d72] px-3 py-2 text-xs font-semibold text-white"><ArrowLeft size={14} /> Edit Design</a>
        </div>
      </header>
      <section className="mx-auto flex min-h-[calc(100vh-65px)] justify-center overflow-x-auto p-4 md:p-8">
        <div className={`h-[calc(100vh-130px)] min-h-[620px] overflow-y-auto overflow-x-hidden rounded-xl bg-white shadow-xl transition-all ${mode === "mobile" ? "w-[390px] max-w-full border-[8px] border-[#292524]" : "w-full max-w-[1100px]"}`}>
          <InvitationPageContent
            invitation={draft.invitation}
            guestName="Nama Tamu"
            preview
            templateOverride={draft.template}
          />
        </div>
      </section>
      <p className="pb-5 text-center text-xs text-[#817774]">Preview ini mengikuti perubahan Visual Builder secara langsung selama tab builder tetap terbuka.</p>
    </main>
  );
}

export default AdminTemplatePreview;
