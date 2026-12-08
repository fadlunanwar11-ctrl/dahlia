import Navbar from "../components/Navbar";
import "./Home.css";
import FeaturedTemplates from "../components/FeaturedTemplates";
import WhyDahlia from "../components/WhyDahlia";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { CalendarDays, Palette, Share2 } from "lucide-react";

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-label">DIGITAL INVITATION</span>
            <h1>Undangan Digital<br />buat undangan <span>website</span>-mu</h1>
            <p className="hero-promo">Promo Terbatas</p>
            <Link to="/catalog" className="hero-primary">
              Lihat Katalog
            </Link>

            <div className="countdown" aria-label="Countdown promo">
              <div><strong>00</strong><span>Hari</span></div>
              <div><strong>00</strong><span>Jam</span></div>
              <div><strong>00</strong><span>Menit</span></div>
              <div><strong>00</strong><span>Detik</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit"></div>
          </div>
        </section>

        <section className="luxury-stats">
          <div className="stat-copy">1.000++<br /><strong>Undangan<br />dibuat</strong></div>
          <div className="phone-showcase" aria-label="Contoh undangan">
            <div className="phone-card phone-left">
              <span>THE WEDDING</span>
              <h3>Adrian</h3>
              <b>&</b>
              <h3>Amelia</h3>
            </div>
            <div className="phone-card phone-center">
              <span>THE WEDDING</span>
              <h3>Adrian</h3>
              <b>&</b>
              <h3>Amelia</h3>
            </div>
            <div className="phone-card phone-right">
              <span>THE WEDDING</span>
              <h3>Adrian</h3>
              <b>&</b>
              <h3>Amelia</h3>
            </div>
          </div>
          <div className="stat-copy">10.000++<br /><strong>Undangan<br />disebar</strong></div>
        </section>

        <section className="occasion-line">
          Wedding, Engagement, Ngunduh Mantu, Aqiqah, Khitan & lainnya
        </section>

        <section className="order-gallery" id="about">
          <h2>Sudah Order</h2>
          <div className="gallery-grid">
            {[1, 2, 3, 4, 5].map((item) => (
              <div className={`gallery-card gallery-${item}`} key={item}>
                <div className="gallery-glow"></div>
              </div>
            ))}
          </div>
        </section>

        <section className="theme-intro" id="templates">
          <span>Pilih Tema</span>
          <h2>Berbagai desain elegan yang dapat dipilih sesuai selera.</h2>
          <div className="theme-features">
            <div><Palette size={22} /><strong>Beragam Tema</strong><small>Luxury, floral, modern, dan adat</small></div>
            <div><CalendarDays size={22} /><strong>Detail Acara</strong><small>Informasi lengkap untuk tamu</small></div>
            <div><Share2 size={22} /><strong>Mudah Dibagikan</strong><small>Melalui tautan atau WhatsApp</small></div>
          </div>
        </section>

        <FeaturedTemplates />
        <WhyDahlia />
      </main>
      <Footer />
    </>
  );
}

export default Home;
