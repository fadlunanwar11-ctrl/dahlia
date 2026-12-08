
import { ArrowUpRight } from "lucide-react";
import "./HomeSections.css";
import templates from "../data/templates";
import { Link } from "react-router-dom";


function FeaturedTemplates() {
  return (
    <section className="templates-section" id="templates">
      <div className="section-heading">
        <span className="section-label">OUR COLLECTION</span>
        <h2>Beautiful Designs for Your Special Day</h2>
        <p>
          Find the perfect invitation that tells your unique love story.
        </p>
      </div>

      <div className="template-grid">
        {templates.map((template) => (
          <article className="template-item" key={template.id}>
            <div className={`template-preview ${template.style}`}>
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

