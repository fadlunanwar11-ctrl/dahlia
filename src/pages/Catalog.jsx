import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import templates from "../data/templates";
import "./Catalog.css";
import { Link } from "react-router-dom";
import { useState } from "react";

function Catalog() {
  const [category, setCategory] = useState("Semua");
  const categories = ["Semua", ...new Set(templates.map((item) => item.category))];
  const filteredTemplates = category === "Semua"
    ? templates
    : templates.filter((item) => item.category === category);

  return (
    <>
      <Navbar />

      <main className="catalog-page">
        <section className="catalog-header">
          <span>DAHLIA COLLECTION</span>
          <h1>Find Your Perfect Invitation</h1>
          <p>
            Explore our elegant digital wedding invitation collection for your
            special day.
          </p>
        </section>

        <section className="catalog-list">
          <div className="catalog-info">
            <p>{filteredTemplates.length} DESIGNS AVAILABLE</p>
            <span>All invitations start from Rp39.000</span>
          </div>

          <div className="catalog-filters" aria-label="Filter template">
            {categories.map((item) => (
              <button
                type="button"
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
                key={item}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="catalog-grid">
            {filteredTemplates.map((template) => (
              <Link
                key={template.id}
                to={`/catalog/${template.slug}`}
                className="catalog-card-link"
              >
                <div className={`catalog-preview ${template.style}`}>
                  <span>THE WEDDING OF</span>
                  <div className="catalog-flower">✿</div>
                  <h2>Adrian</h2>
                  <span className="catalog-and">&</span>
                  <h2>Amelia</h2>
                  <div className="catalog-date">12 . 12 . 2027</div>
                </div>

                <div className="catalog-card-info">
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
