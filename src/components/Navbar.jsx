import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import icon from "../assets/dahlia.png";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const account = (() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-account"));
    } catch {
      return null;
    }
  })();

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="site-navbar sticky top-0 z-50 flex h-20 items-center justify-between border-b border-dahlia-beige bg-dahlia-paper/95 px-6 backdrop-blur-xl md:px-12 lg:px-[8vw]">
      <Link to="/" className="site-brand flex items-center gap-2 text-2xl font-bold tracking-tight" onClick={closeMenu}>
        <img src={icon} alt="Dahlia Logo" className="h-9 w-9 rounded-full object-cover" />
        dahlia<span className="text-dahlia-rose">.</span>
      </Link>

      <button
        className="grid h-10 w-10 place-items-center rounded-full border border-dahlia-beige text-dahlia-text lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Tutup navigasi" : "Buka navigasi"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      <nav className={`site-navigation ${isOpen ? "is-open" : ""} ${isOpen ? "absolute flex" : "hidden"} left-0 right-0 top-20 flex-col gap-5 border-b border-dahlia-beige bg-dahlia-paper px-6 py-6 shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}>
        <Link to="/" onClick={closeMenu} className="text-sm text-dahlia-muted transition hover:text-dahlia-rose">Beranda</Link>
        <Link to="/design" onClick={closeMenu} className="text-sm text-dahlia-muted transition hover:text-dahlia-rose">Template</Link>
        <Link to="/#about" onClick={closeMenu} className="text-sm text-dahlia-muted transition hover:text-dahlia-rose">Tentang</Link>
        <Link to="/#contact" onClick={closeMenu} className="text-sm text-dahlia-muted transition hover:text-dahlia-rose">Kontak</Link>
        {account ? (
          <Link to="/dashboard" onClick={closeMenu} className="inline-flex min-h-10 items-center justify-center rounded-full bg-dahlia-rose px-6 py-2 text-sm font-bold text-white transition hover:bg-dahlia-rose-dark lg:ml-2">Dashboard</Link>
        ) : (
          <div className="flex flex-wrap items-center gap-3 lg:ml-2">
            <Link to="/account" onClick={closeMenu} className="text-sm font-bold text-dahlia-text">Masuk</Link>
            <Link to="/design" onClick={closeMenu} className="inline-flex min-h-10 items-center justify-center rounded-full bg-dahlia-rose px-6 py-2 text-sm font-bold text-white transition hover:bg-dahlia-rose-dark">Buat Undangan</Link>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
