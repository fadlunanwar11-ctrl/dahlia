import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import templates from "../data/templates";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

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

function Catalog() {
  const [category, setCategory] = useState("Semua");
  const [availableTemplates, setAvailableTemplates] = useState(getPublishedTemplates);

  useEffect(() => {
    let active = true;
    apiRequest("/templates", { auth: false })
      .then(({ templates: remote = [] }) => {
        if (active && remote.length) setAvailableTemplates(remote);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  const categories = ["Semua", ...new Set(availableTemplates.map((item) => item.category))];
  const filteredTemplates = category === "Semua"
    ? availableTemplates
    : availableTemplates.filter((item) => item.category === category);

  return (
    <>
      <Navbar />

      <main className="min-h-screen">
        <section className="bg-dahlia-cream px-6 py-16 text-center md:px-12 md:py-20">
          <span className="text-xs font-bold tracking-[0.28em] text-dahlia-rose">DAHLIA COLLECTION</span>
          <h1 className="mt-4 text-4xl md:text-6xl">Find Your Perfect Invitation</h1>
          <p className="mx-auto mt-4 max-w-xl text-dahlia-muted">
            Explore our elegant digital wedding invitation collection for your
            special day.
          </p>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
          <div className="flex flex-wrap justify-between gap-3 text-xs font-bold tracking-[0.16em] text-dahlia-muted">
            <p>{filteredTemplates.length} DESIGNS AVAILABLE</p>
            <span>All invitations start from Rp39.000</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter template">
            {categories.map((item) => (
              <button
                type="button"
                className={`rounded-full border px-4 py-2 text-sm ${category === item ? "border-dahlia-rose bg-dahlia-rose text-white" : "border-dahlia-rose/20 bg-white text-dahlia-text"}`}
                onClick={() => setCategory(item)}
                key={item}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <Link
                key={template.id}
                to={`/catalog/${template.slug}`}
                className="group overflow-hidden rounded-3xl border border-dahlia-rose/10 bg-white shadow-[0_18px_50px_rgba(77,55,52,.08)]"
              >
                <div className={`aspect-[4/5] bg-[linear-gradient(145deg,#fffdfb,#f4e7e3)] p-8 text-center transition duration-500 group-hover:scale-[1.02] template-style-${template.style}`}>
                  <span>THE WEDDING OF</span>
                  <div className="catalog-flower">✿</div>
                  <h2>Adrian</h2>
                  <span className="catalog-and">&</span>
                  <h2>Amelia</h2>
                  <div className="catalog-date">12 . 12 . 2027</div>
                </div>

                <div className="p-5">
                  <div>
                    <span className="catalog-category">
                      {template.category}
                    </span>
                    <h3>{template.name}</h3>
                    <p>Rp{template.price.toLocaleString("id-ID")}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Catalog;
