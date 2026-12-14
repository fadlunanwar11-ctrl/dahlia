import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import templates from "../data/templates";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";
import { ArrowUpRight, MessageCircle, Sparkles } from "lucide-react";

function getPublishedTemplates() {
  return templates;
}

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
  const [availableTemplates, setAvailableTemplates] = useState(getPublishedTemplates);

  useEffect(() => {
    let active = true;
    apiRequest("/templates", { auth: false })
      .then(({ templates: remote = [] }) => {
        if (active && remote.length) {
          setAvailableTemplates(remote.map((template) => ({
            ...template,
            status: template.status?.toLowerCase(),
          })));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  const publishedTemplates = availableTemplates.filter((template) => template.status !== "draft");
  const filteredTemplates = publishedTemplates.filter((template) => matchesFilter(template, filter));

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#fffdfb]">
        <section className="border-b border-dahlia-rose/10 px-6 py-16 text-center md:px-12 md:py-20">
          <div className="mx-auto max-w-3xl">
            <span className="text-xs font-bold tracking-[0.28em] text-dahlia-rose">KOLEKSI DAHLIA</span>
            <h1 className="mt-4 text-4xl md:text-6xl">Desain undangan</h1>
            <p className="mx-auto mt-5 max-w-2xl leading-7 text-dahlia-muted">
              Pilih desain yang paling menggambarkan cerita cinta kalian. Semua dapat disesuaikan dengan detail pernikahan.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
          <div className="flex flex-wrap justify-between gap-3 text-xs font-bold tracking-[0.16em] text-dahlia-muted">
            <p>{filteredTemplates.length} DESAIN TERSEDIA</p>
            <span>Mulai dari Rp39.000</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter template">
            {filters.map((item) => (
              <button
                type="button"
                className={`rounded-full border px-4 py-2 text-sm transition ${filter === item ? "border-dahlia-rose bg-dahlia-rose text-white" : "border-dahlia-rose/20 bg-white text-dahlia-text hover:border-dahlia-rose/50"}`}
                onClick={() => setFilter(item)}
                key={item}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <Link
                key={template.id}
                to={`/design/${template.slug}`}
                className="group overflow-hidden rounded-[28px] border border-dahlia-rose/10 bg-white shadow-[0_18px_50px_rgba(77,55,52,.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(77,55,52,.14)]"
              >
                <div className={`relative aspect-[4/5] overflow-hidden bg-[linear-gradient(145deg,#fffdfb,#f4e7e3)] p-8 text-center template-style-${template.style}`}>
                  {template.assets?.cover ? (
                    <img
                      src={template.assets.cover}
                      alt={`Preview ${template.name}`}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/45"></div>
                  <div className="relative z-10 flex h-full flex-col items-center justify-center rounded-[80px_80px_18px_18px] border border-dahlia-gold/30 bg-white/65 px-5 py-10 shadow-inner">
                    <span className="text-[9px] font-bold tracking-[0.25em] text-dahlia-rose">THE WEDDING OF</span>
                    <div className="my-8 text-4xl text-dahlia-rose">✿</div>
                    <h2 className="text-3xl">Adrian</h2>
                    <span className="my-1 text-xl text-dahlia-gold">&</span>
                    <h2 className="text-3xl">Amelia</h2>
                    <div className="mt-8 text-[10px] tracking-[0.16em]">12 . 12 . 2027</div>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-dahlia-rose">
                      {template.category}
                    </span>
                    <h3 className="mt-1 truncate text-xl">{template.name}</h3>
                    <p className="mt-1 text-sm font-semibold text-dahlia-muted">Rp{Number(template.price || 39000).toLocaleString("id-ID")}</p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-dahlia-rose/20 text-dahlia-rose transition group-hover:bg-dahlia-rose group-hover:text-white">
                    <ArrowUpRight size={18} />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {filteredTemplates.length === 0 && (
            <div className="mt-8 rounded-3xl border border-dahlia-rose/10 bg-dahlia-cream px-6 py-12 text-center text-dahlia-muted">
              Belum ada desain pada kategori ini.
            </div>
          )}

          <section className="mt-16 grid items-center gap-8 rounded-[32px] bg-dahlia-cream px-7 py-10 md:grid-cols-[1fr_auto] md:px-12">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-dahlia-rose">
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
