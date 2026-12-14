import Navbar from "../components/Navbar";
import FeaturedTemplates from "../components/FeaturedTemplates";
import WhyDahlia from "../components/WhyDahlia";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Heart,
  Palette,
  Share2,
  Sparkles,
} from "lucide-react";

const benefits = [
  {
    icon: Palette,
    title: "Desain personal",
    description: "Pilih tema lalu sesuaikan warna, foto, dan detail sesuai cerita kalian.",
  },
  {
    icon: CalendarDays,
    title: "Informasi lengkap",
    description: "Jadwal acara, lokasi, hitung mundur, dan konfirmasi kehadiran dalam satu link.",
  },
  {
    icon: Share2,
    title: "Mudah dibagikan",
    description: "Bagikan undangan melalui WhatsApp tanpa perlu mengirim file satu per satu.",
  },
];

const steps = [
  ["01", "Pilih desain", "Temukan tema yang paling cocok dengan momen kalian."],
  ["02", "Personalisasi", "Isi detail acara, foto, cerita, dan informasi hadiah."],
  ["03", "Bagikan", "Simpan undangan lalu bagikan tautannya kepada tamu."],
];

function Home() {
  return (
    <>
      <Navbar />
      <main className="overflow-hidden bg-[#fffdfb] text-[#514240]">
        <section className="relative isolate px-6 pb-20 pt-16 md:px-12 md:pb-28 md:pt-24 lg:px-[8vw]">
          <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-[520px] w-[520px] rounded-full bg-[#f4e5e1]/70 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.02fr_.98fr]">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ead8d3] bg-white/80 px-4 py-2 text-[10px] font-bold tracking-[.24em] text-[#a76d72]">
                <Sparkles size={13} /> THE ART OF INVITING
              </span>
              <h1 className="mt-7 font-serif text-5xl leading-[1.08] tracking-[-.045em] text-[#493a38] sm:text-6xl lg:text-[76px]">
                Cerita cinta kalian,
                <span className="block italic text-[#a76d72]">dalam satu undangan.</span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-8 text-[#887875] md:text-lg">
                Buat undangan pernikahan digital yang elegan, personal, dan mudah dibagikan.
                Pilih desain, atur setiap detail, lalu bagikan momen istimewa kalian.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  to="/design"
                  className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#a76d72] px-7 py-3 text-sm font-bold text-white shadow-[0_12px_28px_rgba(167,109,114,.22)] transition hover:-translate-y-0.5 hover:bg-[#925b61]"
                >
                  Jelajahi desain <ArrowRight size={17} />
                </Link>
                <Link
                  to="/account"
                  className="inline-flex min-h-12 items-center rounded-full border border-[#dfc9c4] bg-white px-7 py-3 text-sm font-bold text-[#76595a] transition hover:border-[#a76d72] hover:bg-[#fff8f6]"
                >
                  Mulai buat undangan
                </Link>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#927f7b]">
                <span className="inline-flex items-center gap-2"><Check size={15} className="text-[#a76d72]" /> Bisa disesuaikan</span>
                <span className="inline-flex items-center gap-2"><Check size={15} className="text-[#a76d72]" /> Praktis dibagikan</span>
                <span className="inline-flex items-center gap-2"><Check size={15} className="text-[#a76d72]" /> Mulai Rp39.000</span>
              </div>
            </div>

            <div className="relative mx-auto flex min-h-[440px] w-full max-w-[560px] items-center justify-center sm:min-h-[540px]">
              <div className="absolute h-[360px] w-[360px] rounded-full border border-[#d9c2a5]/60 bg-[radial-gradient(circle,#f8eeea_0%,#fdf8f4_62%,transparent_63%)] sm:h-[470px] sm:w-[470px]" />
              <div className="absolute left-[4%] top-[16%] h-20 w-20 rounded-full border border-[#d9c2a5]/50 bg-white/60" />
              <div className="absolute bottom-[12%] right-[3%] h-28 w-28 rounded-full border border-[#d9c2a5]/40" />
              <div className="relative z-10 w-[min(66%,290px)] -rotate-3 rounded-t-[150px] rounded-b-2xl border border-[#d6bd9b] bg-[#fffaf5] p-3 shadow-[0_28px_70px_rgba(88,61,54,.18)]">
                <div className="flex min-h-[390px] flex-col items-center justify-center rounded-t-[140px] rounded-b-xl border border-[#e5d4c0] bg-[radial-gradient(circle_at_50%_25%,#fff_0%,#fbf0e9_55%,#f0dfd4_100%)] px-5 py-10 text-center">
                  <span className="text-[8px] font-bold tracking-[.3em] text-[#a76d72]">THE WEDDING OF</span>
                  <div className="my-7 font-serif text-5xl italic text-[#b28b78]">A <span className="text-3xl">&</span> A</div>
                  <div className="h-px w-14 bg-[#c9a982]" />
                  <h2 className="mt-6 font-serif text-3xl text-[#614c49]">Adrian</h2>
                  <span className="my-1 font-serif text-xl italic text-[#a76d72]">&</span>
                  <h2 className="font-serif text-3xl text-[#614c49]">Amelia</h2>
                  <p className="mt-7 text-[9px] font-semibold tracking-[.24em] text-[#8e7770]">12 DESEMBER 2027</p>
                  <div className="mt-8 text-[9px] tracking-[.18em] text-[#a38c82]">SAVE THE DATE</div>
                </div>
              </div>
              <div className="absolute right-[2%] top-[20%] z-20 rounded-2xl border border-[#efe1dc] bg-white/95 p-4 shadow-[0_14px_40px_rgba(88,61,54,.12)] sm:right-0">
                <div className="flex items-center gap-2 text-[#a76d72]"><Heart size={15} fill="currentColor" /><span className="text-[9px] font-bold tracking-[.16em]">MADE WITH LOVE</span></div>
                <p className="mt-2 font-serif text-lg text-[#614c49]">Your special day</p>
              </div>
              <div className="absolute bottom-[13%] left-0 z-20 rounded-2xl border border-[#efe1dc] bg-white/95 px-4 py-3 shadow-[0_14px_40px_rgba(88,61,54,.12)]">
                <p className="text-[9px] font-bold tracking-[.15em] text-[#a76d72]">DIGITAL INVITATION</p>
                <p className="mt-1 text-xs text-[#796562]">Beautifully yours.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#eee2dc] bg-[#fbf5f1] px-6 py-16 md:px-12 lg:px-[8vw]" id="about">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-[10px] font-bold tracking-[.28em] text-[#a76d72]">WHY DAHLIA</span>
              <h2 className="mt-4 font-serif text-3xl leading-tight text-[#514240] md:text-5xl">Lebih dari sekadar undangan.</h2>
              <p className="mt-4 leading-7 text-[#887875]">Semua yang dibutuhkan untuk mengundang orang-orang tersayang, dirancang dalam pengalaman yang sederhana.</p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {benefits.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-3xl border border-[#eee0da] bg-white p-7 shadow-[0_12px_35px_rgba(77,55,52,.04)]">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#f8eeeb] text-[#a76d72]"><Icon size={22} /></span>
                  <h3 className="mt-6 font-serif text-2xl">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#887875]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-20 md:px-12 md:py-24 lg:px-[8vw]">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <div>
              <span className="text-[10px] font-bold tracking-[.28em] text-[#a76d72]">HOW IT WORKS</span>
              <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">Tiga langkah menuju hari istimewa.</h2>
              <p className="mt-5 leading-7 text-[#887875]">Mulai dari desain pilihan hingga undangan siap dibagikan. Tidak perlu mencetak atau mengirim file satu per satu.</p>
              <Link to="/design" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#a76d72] hover:gap-3">
                Lihat semua desain <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {steps.map(([number, title, description]) => (
                <article key={number} className="rounded-3xl border border-[#eee2dc] bg-[#fffaf7] p-6">
                  <span className="font-serif text-4xl italic text-[#c49a8c]">{number}</span>
                  <h3 className="mt-7 font-serif text-xl">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#887875]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#f8eeeb] px-6 py-16 md:px-12 lg:px-[8vw]" id="pricing">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-[32px] border border-[#ead8d3] bg-[#fffdfb] p-8 shadow-[0_20px_60px_rgba(77,55,52,.06)] md:flex-row md:items-center md:justify-between md:p-12">
            <div className="max-w-2xl">
              <span className="text-[10px] font-bold tracking-[.26em] text-[#a76d72]">SIMPLE & PERSONAL</span>
              <h2 className="mt-3 font-serif text-3xl md:text-4xl">Mulai wujudkan undangan impian.</h2>
              <p className="mt-3 text-sm leading-7 text-[#887875]">Paket Basic Dahlia mulai dari Rp39.000. Pilih desain, personalisasi detail, dan siapkan tautan undangan kalian.</p>
            </div>
            <div className="shrink-0">
              <p className="font-serif text-4xl text-[#a76d72]">Rp39.000</p>
              <Link to="/design" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#a76d72] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#925b61]">
                Pilih desain <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="px-6 py-20 md:px-12 lg:px-[8vw]" id="templates">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
              <div>
                <span className="text-[10px] font-bold tracking-[.28em] text-[#a76d72]">THE COLLECTION</span>
                <h2 className="mt-3 font-serif text-4xl md:text-5xl">Temukan desain kalian.</h2>
              </div>
              <Link to="/design" className="inline-flex items-center gap-2 text-sm font-bold text-[#a76d72]">Semua template <ArrowRight size={16} /></Link>
            </div>
            <FeaturedTemplates />
          </div>
        </section>
        <WhyDahlia />
      </main>
      <Footer />
    </>
  );
}

export default Home;
