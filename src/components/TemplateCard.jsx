import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

function TemplateCard({ template }) {
  const cover = template.thumbnail || template.assets?.cover;
  const design = template.design || {};
  const price = Number(template.price ?? 39000);

  return (
    <Link
      to={`/design/${template.slug}`}
      className={`template-card template-style-${template.style || "floral"}`}
      style={{
        "--template-primary": design.primaryColor || "#B77C81",
        "--template-paper": design.backgroundColor || "#FFFDFC",
        "--template-frame": design.frameColor || "#BBA17D",
      }}
      aria-label={`Lihat desain ${template.name}`}
    >
      <div className="template-card-art">
        {cover && <img className="template-card-image" src={cover} alt="" />}
        <div className="template-card-paper">
          <span className="template-card-eyebrow">THE WEDDING OF</span>
          <span className="template-card-monogram" aria-hidden="true">
            A <i>&</i> A
          </span>
          <span className="template-card-rule" />
          <span className="template-card-name">Adrian</span>
          <span className="template-card-and">&</span>
          <span className="template-card-name">Amelia</span>
          <span className="template-card-date">12 · 12 · 2027</span>
          <span className="template-card-seal" aria-hidden="true">✦</span>
        </div>
      </div>

      <div className="template-card-info">
        <div className="min-w-0">
          <span className="template-card-category">{template.category || "Dahlia collection"}</span>
          <h3>{template.name}</h3>
          <p>Rp{price.toLocaleString("id-ID")}</p>
        </div>
        <span className="template-card-arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </div>
    </Link>
  );
}

export default TemplateCard;
