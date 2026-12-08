import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import templates from "../data/templates";
import "./TemplateDetail.css";


function TemplateDetail() {
  const { slug } = useParams();

  const template = templates.find((item) => item.slug === slug);

  if (!template) {
    return (
      <>
        <Navbar />
        <main className="template-not-found">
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

      <main className="template-detail">
        <Link to="/catalog" className="back-link">
          <ArrowLeft size={17} />
          Back to Collection
        </Link>

        <div className="detail-layout">
          <div className={`detail-preview ${template.style}`}>
            <span>THE WEDDING OF</span>
            <div className="detail-flower">✿</div>
            <h2>Adrian</h2>
            <span className="detail-and">&</span>
            <h2>Amelia</h2>
            <div className="detail-date">12 . 12 . 2027</div>
          </div>

          <div className="detail-content">
            <span className="detail-category">{template.category}</span>

            <h1>{template.name}</h1>

            <p className="detail-description">{template.description}</p>

            <h2 className="detail-price">
              Rp{template.price.toLocaleString("id-ID")}
            </h2>

            <div className="detail-features">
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
              className="detail-order-button"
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
