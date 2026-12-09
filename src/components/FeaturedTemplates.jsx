
import { ArrowUpRight } from "lucide-react";
import templates from "../data/templates";
import { Link } from "react-router-dom";


function FeaturedTemplates() {
  return (
    <section className="bg-dahlia-ivory px-6 py-20 md:px-12 lg:px-[8vw]" id="templates">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold tracking-[0.24em] text-dahlia-rose">OUR COLLECTION</span>
        <h2>Beautiful Designs for Your Special Day</h2>
        <p>
          Find the perfect invitation that tells your unique love story.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <article className="overflow-hidden rounded-3xl border border-dahlia-rose/10 bg-white" key={template.id}>
            <div className={`aspect-[4/5] bg-dahlia-cream p-8 text-center template-style-${template.style}`}>
              <span className="preview-label">THE WEDDING OF</span>
              <span className="preview-flower">✿</span>
              <h3>Adrian</h3>
              <span className="preview-and">&</span>
              <h3>Amelia</h3>
              <span className="preview-date">12 . 12 . 2027</span>
            </div>

            <div className="template-info">
              <div>
                <span className="template-category">
                  {template.category}
                </span>
                <h3>{template.name}</h3>
                <p>Rp{template.price.toLocaleString("id-ID")}</p>
              </div>

              <Link
                to={`/catalog/${template.slug}`}
                className="template-arrow"
                aria-label={`Lihat ${template.name}`}
              >
                <ArrowUpRight size={20} />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="templates-action">
        <Link to="/catalog" className="outline-button">
          Explore All Templates
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}

export default FeaturedTemplates;

