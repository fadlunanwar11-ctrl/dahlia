import { useEffect, useId, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowLeft, Copy, Monitor, Smartphone } from "lucide-react";
import InvitationPageContent from "../components/InvitationPageContent";

function AdminTemplatePreview() {
  const { slug } = useParams();
  return <AdminTemplatePreviewContent key={slug} slug={slug} />;
}

function AdminTemplatePreviewContent({ slug }) {
  const [mode, setMode] = useState("desktop");
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);
  const requestId = useId();
  const draftRef = useRef(null);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return undefined;
    const channel = new BroadcastChannel("dahlia-template-preview");
    channel.onmessage = (event) => {
      const message = event.data;
      if (message?.type === "draft" && message.requestId === requestId && message.draft?.template) {
        setDraft(message.draft);
      }
      if (message?.type === "update" && message.draft?.template) {
        setDraft(message.draft);
        if (message.slug !== slug) {
          window.history.replaceState(window.history.state, "", `/admin/template-preview/${message.slug}`);
        }
      }
      if (message?.type === "request" && message.slug === slug && draftRef.current?.template) {
        channel.postMessage({ type: "draft", requestId: message.requestId, draft: draftRef.current });
      }
    };
    channel.postMessage({ type: "request", requestId, slug });
    return () => {
      channel.close();
    };
  }, [slug, requestId]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  function editDesign() {
    const currentSlug = draft?.template?.slug || slug;
    window.open(`/admin/templates?edit=${encodeURIComponent(currentSlug)}`, "_blank", "noopener,noreferrer");
  }

  if (!draft?.template || !draft?.invitation) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8f6f3] p-6 text-center">
        <div className="max-w-md rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#332c2b]">Preview belum tersedia</h1>
          <p className="mt-3 text-sm leading-6 text-[#817774]">
            Buka preview melalui Visual Builder. Draft dikirim langsung antar-tab dan tidak disimpan di browser.
          </p>
          <a href="/admin/templates" className="mt-5 inline-flex rounded-xl bg-dahlia-rose px-5 py-3 text-sm font-semibold text-white">Kembali ke Template Manager</a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f3efeb]">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-black/5 bg-white/95 px-4 py-3 backdrop-blur md:px-8">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dahlia-rose">Dahlia · Template preview</p>
          <h1 className="truncate text-lg font-semibold text-[#332c2b]">{draft.template.name || "Template baru"}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-black/10 bg-[#f8f6f3] p-1">
            <button type="button" onClick={() => setMode("desktop")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${mode === "desktop" ? "bg-white text-dahlia-rose-dark shadow-sm" : "text-[#817774]"}`}><Monitor size={14} /> Desktop</button>
            <button type="button" onClick={() => setMode("mobile")} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${mode === "mobile" ? "bg-white text-dahlia-rose-dark shadow-sm" : "text-[#817774]"}`}><Smartphone size={14} /> Mobile</button>
          </div>
          <button type="button" onClick={copyUrl} className="inline-flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-xs font-semibold text-dahlia-muted"><Copy size={14} /> {copied ? "Tersalin" : "Salin URL"}</button>
          <button type="button" onClick={editDesign} className="inline-flex items-center gap-2 rounded-lg bg-dahlia-rose px-3 py-2 text-xs font-semibold text-white"><ArrowLeft size={14} /> Edit Design</button>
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
      <p className="pb-5 text-center text-xs text-[#817774]">Preview ini mengikuti perubahan Visual Builder selama tab sumber tetap terbuka.</p>
    </main>
  );
}

export default AdminTemplatePreview;
