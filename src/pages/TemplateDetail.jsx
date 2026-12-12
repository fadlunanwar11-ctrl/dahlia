import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";
import templates from "../data/templates";


function getPublishedTemplates() {
  try {
    const saved = JSON.parse(localStorage.getItem("dahlia-admin-templates"));
    if (!Array.isArray(saved)) return templates;
    const managedBySlug = new Map(saved.map((item) => [item.slug, item]));
    const builtIn = templates
      .map((item) => managedBySlug.get(item.slug) || item)
      .filter((item) => item.status !== "draft");
    const custom = saved.filter(
      (item) => item.status === "published" && !templates.some((base) => base.slug === item.slug)
    );
    return [...builtIn, ...custom];
  } catch {
    return templates;
  }
}

function TemplateDetail() {
  const { slug } = useParams();
  const [template, setTemplate] = useState(() => getPublishedTemplates().find((item) => item.slug === slug) || null);

  useEffect(() => {
    let active = true;
    apiRequest(`/templates/${encodeURIComponent(slug)}`, { auth: false })
      .then(({ template: remote }) => { if (active) setTemplate(remote); })
      .catch(() => { if (active) setTemplate(null); });
    return () => { active = false; };
  }, [slug]);

  if (!template) {
    return (
      <>
        <Navbar />
        <main className="mx-auto min-h-[50vh] max-w-xl px-6 py-20 text-center">
          <h1>Template Not Found</h1>
          <p>Maaf, template yang kamu cari tidak tersedia.</p>
          <Link to="/catalog">Back to Catalog</Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-12">
        <Link to="/catalog" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-dahlia-muted">
          <ArrowLeft size={17} />
          Back to Collection
        </Link>

        <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div className={`aspect-[4/5] rounded-[32px] bg-dahlia-cream p-10 text-center shadow-[0_24px_70px_rgba(77,55,52,.12)] template-style-${template.style}`}>
            <span>THE WEDDING OF</span>
            <div className="detail-flower">✿</div>
            <h2>Adrian</h2>
            <span className="detail-and">&</span>
            <h2>Amelia</h2>
            <div className="detail-date">12 . 12 . 2027</div>
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-xs font-bold tracking-[0.24em] text-dahlia-rose">{template.category}</span>

            <h1>{template.name}</h1>

            <p className="mt-5 leading-7 text-dahlia-muted">{template.description}</p>

            <h2 className="mt-6 text-3xl text-dahlia-rose">
              Rp{template.price.toLocaleString("id-ID")}
            </h2>

            <div className="mt-6 space-y-3">
              <p>
                <Check size={17} /> Elegant invitation design
              </p>
              <p>
                <Check size={17} /> Easy to share with one link
              </p>
              <p>
                <Check size={17} /> Personalized wedding details
              </p>
            </div>

            <Link
              to={`/order/${template.slug}`}
              className="mt-8 inline-flex w-fit items-center rounded-full bg-dahlia-rose px-7 py-3.5 font-bold text-white"
            >
              Choose This Template
            </Link>

            <p className="detail-note">
              Your special day deserves a beautiful invitation.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default TemplateDetail;
