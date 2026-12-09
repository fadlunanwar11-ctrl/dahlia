import Navbar from "../components/Navbar";
import FeaturedTemplates from "../components/FeaturedTemplates";
import WhyDahlia from "../components/WhyDahlia";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { CalendarDays, Palette, Share2 } from "lucide-react";

function Home() {
  return (
    <>
      <Navbar />

      <main className="overflow-hidden">
        <section className="relative grid min-h-[620px] items-center px-6 py-20 md:px-12 lg:grid-cols-[1.05fr_.95fr] lg:px-[8vw]" id="home">
          <div className="relative z-10 max-w-3xl">
            <span className="mb-5 inline-block text-xs font-bold tracking-[0.34em] text-dahlia-rose">DIGITAL INVITATION</span>
            <h1 className="text-5xl leading-[1.05] md:text-7xl">Undangan Digital<br />buat undangan <span className="italic text-dahlia-rose">website</span>-mu</h1>
            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-dahlia-muted">Promo Terbatas</p>
            <Link to="/catalog" className="mt-5 inline-flex rounded-full bg-dahlia-rose px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(167,109,114,.22)] transition hover:-translate-y-0.5 hover:bg-dahlia-rose-dark">
              Lihat Katalog
            </Link>

            <div className="mt-9 flex gap-2" aria-label="Countdown promo">
              {[["00","Hari"],["00","Jam"],["00","Menit"],["00","Detik"]].map(([value,label]) => (
                <div className="flex min-w-16 flex-col items-center rounded-xl border border-dahlia-rose/10 bg-white/80 px-3 py-3" key={label}><strong className="text-lg">{value}</strong><span className="text-[10px] uppercase text-dahlia-muted">{label}</span></div>
              ))}
            </div>
          </div>

          <div className="relative hidden min-h-[480px] lg:block">
            <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dahlia-gold/30 bg-[radial-gradient(circle_at_center,#f8f2ed_0,#fffdfb_58%,transparent_59%)] shadow-[0_30px_80px_rgba(167,109,114,.12)]"></div>
          </div>
        </section>

        <section className="grid items-end gap-4 bg-dahlia-cream px-6 py-14 md:grid-cols-[140px_1fr_140px] md:px-12 lg:px-[8vw]">
          <div className="text-center text-2xl text-dahlia-rose md:text-left">1.000++<br /><strong className="text-dahlia-text">Undangan dibikin</strong></div>
          <div className="flex h-72 items-end justify-center gap-3 overflow-hidden" aria-label="Contoh undangan">
            <div className="h-56 w-36 -rotate-6 rounded-t-[48px] border border-dahlia-gold/20 bg-white px-4 py-12 text-center shadow-xl">
              <span>THE WEDDING</span>
              <h3>Adrian</h3>
              <b>&</b>
              <h3>Amelia</h3>
            </div>
            <div className="h-64 w-40 rounded-t-[48px] border border-dahlia-gold/20 bg-[linear-gradient(145deg,#fffdfb,#f3ded9)] px-4 py-12 text-center shadow-2xl">
              <span>THE WEDDING</span>
              <h3>Adrian</h3>
              <b>&</b>
              <h3>Amelia</h3>
            </div>
            <div className="h-56 w-36 rotate-6 rounded-t-[48px] border border-dahlia-gold/20 bg-white px-4 py-12 text-center shadow-xl">
              <span>THE WEDDING</span>
              <h3>Adrian</h3>
              <b>&</b>
              <h3>Amelia</h3>
            </div>
          </div>
          <div className="text-center text-2xl text-dahlia-rose md:text-right">10.000++<br /><strong className="text-dahlia-text">Undangan dibagikan</strong></div>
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
