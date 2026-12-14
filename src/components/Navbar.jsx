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
    <header className="sticky top-0 z-50 flex h-20 items-center justify-between border-b border-[#eadfd9] bg-[#fffdfb]/95 px-6 backdrop-blur-xl md:px-12 lg:px-[8vw]">
      <Link to="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight" onClick={closeMenu}>
        <img src={icon} alt="Dahlia Logo" className="h-9 w-9 rounded-full object-cover" />
        dahlia<span className="text-[#a76d72]">.</span>
      </Link>

      <button
        className="grid h-10 w-10 place-items-center rounded-full border border-[#eadfd9] text-[#76595a] lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Tutup navigasi" : "Buka navigasi"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      <nav className={`${isOpen ? "absolute flex" : "hidden"} left-0 right-0 top-20 flex-col gap-5 border-b border-[#eadfd9] bg-[#fffdfb] px-6 py-6 shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}>
        <Link to="/" onClick={closeMenu} className="text-sm text-[#6e5a57] transition hover:text-[#a76d72]">Beranda</Link>
        <Link to="/design" onClick={closeMenu} className="text-sm text-[#6e5a57] transition hover:text-[#a76d72]">Template</Link>
        <Link to="/#about" onClick={closeMenu} className="text-sm text-[#6e5a57] transition hover:text-[#a76d72]">Tentang</Link>
        <Link to="/#contact" onClick={closeMenu} className="text-sm text-[#6e5a57] transition hover:text-[#a76d72]">Kontak</Link>
        {account ? (
          <Link to="/dashboard" onClick={closeMenu} className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#a76d72] px-6 py-2 text-sm font-bold text-white transition hover:bg-[#925b61] lg:ml-2">Dashboard</Link>
        ) : (
          <div className="flex flex-wrap items-center gap-3 lg:ml-2">
            <Link to="/account" onClick={closeMenu} className="text-sm font-bold text-[#76595a]">Masuk</Link>
            <Link to="/design" onClick={closeMenu} className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#a76d72] px-6 py-2 text-sm font-bold text-white transition hover:bg-[#925b61]">Buat Undangan</Link>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
