import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";
import { MessageCircle, Sparkles } from "lucide-react";
import TemplateCard from "../components/TemplateCard";

const filters = ["Semua", "Animasi", "Floral", "Elegan", "Modern", "Tradisional"];

function matchesFilter(template, filter) {
  if (filter === "Semua") return true;
  const text = `${template.category || ""} ${template.name || ""} ${template.style || ""}`.toLowerCase();
  const keyword = filter.toLowerCase();
  if (filter === "Elegan") return text.includes("classic") || text.includes("elegance") || text.includes("luxury");
  if (filter === "Floral") return text.includes("floral") || text.includes("flower") || text.includes("rose");
  if (filter === "Modern") return text.includes("modern") || text.includes("minimal");
  if (filter === "Tradisional") return text.includes("tradition") || text.includes("adat");
  if (filter === "Animasi") return text.includes("animation") || text.includes("animasi") || text.includes("motion");
  return text.includes(keyword);
}

function Catalog() {
  const [filter, setFilter] = useState("Semua");
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/templates", { auth: false })
      .then(({ templates: remote = [] }) => {
        if (active) {
          setAvailableTemplates(remote.map((template) => ({
            ...template,
            status: template.status?.toLowerCase(),
          })));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Katalog gagal dimuat dari server.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const publishedTemplates = availableTemplates.filter((template) => template.status !== "draft");
  const filteredTemplates = publishedTemplates.filter((template) => matchesFilter(template, filter));

  return (
    <>
      <Navbar />

      <main className="catalog-page min-h-screen">
        <section className="catalog-hero">
          <div className="catalog-hero-inner">
            <span>STATIONERY FOR YOUR STORY</span>
            <h1>Undangan yang terasa seperti kalian.</h1>
            <p>
              Pilih desain yang paling menggambarkan cerita cinta kalian. Semua dapat disesuaikan dengan detail pernikahan.
            </p>
          </div>
        </section>

        <section className="catalog-content">
          <div className="catalog-toolbar">
            <p>{filteredTemplates.length} DESAIN TERSEDIA</p>
            <span>Mulai dari Rp39.000</span>
          </div>

          <div className="catalog-filters" aria-label="Filter template">
            {filters.map((item) => (
              <button
                type="button"
                className={filter === item ? "active" : ""}
                onClick={() => setFilter(item)}
                key={item}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="catalog-grid">
            {filteredTemplates.map((template) => (
              <TemplateCard template={template} key={template.id} />
            ))}
          </div>

          {loading && <div className="catalog-empty" role="status">Memuat desain dari katalog...</div>}
          {error && <div className="catalog-empty" role="alert">{error}</div>}
          {!loading && !error && filteredTemplates.length === 0 && (
            <div className="catalog-empty">
              Belum ada desain pada kategori ini.
            </div>
          )}

          <section className="catalog-custom">
            <div>
              <div className="catalog-custom-label">
                <Sparkles size={15} />
                Desain custom
              </div>
              <h2 className="mt-3 text-3xl md:text-4xl">Tidak ada yang pas di hati?</h2>
              <p className="mt-3 max-w-2xl leading-7 text-dahlia-muted">
                Tim Dahlia dapat membuat undangan khusus sesuai warna, ilustrasi, dan nuansa yang kalian inginkan.
              </p>
            </div>
            <a
              href="https://wa.me/6289666613131?text=Halo%20Dahlia%2C%20saya%20mau%20konsultasi%20undangan%20desain%20custom."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-dahlia-rose px-6 py-3.5 text-sm font-bold text-white"
            >
              <MessageCircle size={17} />
              Konsultasi desain
            </a>
          </section>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Catalog;
