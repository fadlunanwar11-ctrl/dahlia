import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

function TemplateDetail() {
  const { slug } = useParams();
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest(`/templates/${encodeURIComponent(slug)}`, { auth: false })
      .then(({ template: remote }) => { if (active) setTemplate(remote); })
      .catch((requestError) => {
        if (active) {
          setTemplate(null);
          setError(requestError.message || "Desain gagal dimuat dari server.");
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  if (loading) {
    return <><Navbar /><main className="template-not-found min-h-[50vh] p-12 text-center">Memuat desain...</main><Footer /></>;
  }

  if (!template) {
    return (
      <>
        <Navbar />
        <main className="template-not-found mx-auto min-h-[50vh] max-w-xl px-6 py-20 text-center">
          <h1>Desain tidak ditemukan</h1>
          <p>{error || "Maaf, template yang kamu cari tidak tersedia."}</p>
          <Link to="/design">Kembali ke katalog</Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="template-detail-page mx-auto max-w-7xl px-6 py-12 md:px-12">
        <Link to="/design" className="template-detail-back mb-8 inline-flex items-center gap-2 text-sm font-semibold text-dahlia-muted">
          <ArrowLeft size={17} />
          Kembali ke koleksi
        </Link>

        <div className="template-detail-layout grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div className={`template-detail-art template-style-${template.style || "floral"}`} style={{ "--template-primary": template.design?.primaryColor || "#B77C81", "--template-paper": template.design?.backgroundColor || "#FFFDFC", "--template-frame": template.design?.frameColor || "#BBA17D" }}>
            {template.thumbnail || template.assets?.cover ? <img src={template.thumbnail || template.assets.cover} alt="" /> : null}
            <div className="template-detail-paper">
              <span>THE WEDDING OF</span>
              <i aria-hidden="true">DESAIN PILIHAN</i>
              <div className="detail-flower">✿</div>
              <h2>Mempelai Pria</h2>
              <span className="detail-and">&</span>
              <h2>Mempelai Wanita</h2>
              <div className="detail-date">Tanggal Acara</div>
              <small>WITH JOY AND LOVE</small>
            </div>
          </div>

          <div className="template-detail-copy flex flex-col justify-center">
            <span className="detail-category">{template.category}</span>

            <h1>{template.name}</h1>

            <p className="mt-5 leading-7 text-dahlia-muted">{template.description}</p>

            <h2 className="mt-6 text-3xl text-dahlia-rose">
              Rp{Number(template.price).toLocaleString("id-ID")}
            </h2>

            <div className="mt-6 space-y-3">
              <p>
                <Check size={17} /> Desain undangan yang elegan
              </p>
              <p>
                <Check size={17} /> Mudah dibagikan dengan satu tautan
              </p>
              <p>
                <Check size={17} /> Detail acara yang dapat dipersonalisasi
              </p>
            </div>

            <Link
              to={`/order/${template.slug}`}
              className="template-detail-cta mt-8 inline-flex w-fit items-center rounded-full bg-dahlia-rose px-7 py-3.5 font-bold text-white"
            >
              Pilih desain ini
            </Link>

            <p className="detail-note">
              Hari istimewa kalian layak mendapatkan undangan yang berkesan.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default TemplateDetail;
