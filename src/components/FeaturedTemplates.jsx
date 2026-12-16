
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api";
import TemplateCard from "./TemplateCard";

function FeaturedTemplates() {
  const [templates, setTemplates] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/templates", { auth: false })
      .then(({ templates: remote = [] }) => {
        if (active) setTemplates(remote.slice(0, 3));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Koleksi desain gagal dimuat.");
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="featured-collection" id="templates">
      <div className="featured-collection-heading">
        <span>THE DAHLIA COLLECTION</span>
        <h2>Desain untuk cerita kalian.</h2>
        <p>Pilih karya yang terasa paling dekat dengan hari istimewa kalian.</p>
      </div>

      <div className="featured-collection-grid">
        {templates.map((template) => (
          <TemplateCard template={template} key={template.id} />
        ))}
      </div>
      {error && <p role="alert" className="mt-6 text-center text-sm text-dahlia-muted">{error}</p>}

      <div className="featured-collection-action">
        <Link to="/design" className="outline-button">
          Lihat seluruh koleksi
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}

export default FeaturedTemplates;

