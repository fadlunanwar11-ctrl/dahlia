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

  return (
    <header className="sticky top-0 z-50 flex h-20 items-center justify-between border-b border-dahlia-rose/10 bg-dahlia-ivory/95 px-6 backdrop-blur md:px-12 lg:px-[8vw]">
      <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
        <img src={icon} alt="Dahlia Logo" className="h-9 w-9 rounded-full object-cover" />
        dahlia<span className="text-dahlia-rose">.</span>
      </Link>

      <button
        className="grid h-10 w-10 place-items-center lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle navigation"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <nav className={`${isOpen ? "absolute" : "hidden"} left-0 right-0 top-20 flex-col gap-5 border-b border-dahlia-rose/10 bg-dahlia-ivory px-6 py-5 lg:static lg:flex lg:flex-row lg:items-center lg:border-0 lg:bg-transparent lg:p-0 ${isOpen ? "flex" : ""}`}>
        <Link to="/" onClick={() => setIsOpen(false)}>
          Home
        </Link>

        <Link to="/catalog" onClick={() => setIsOpen(false)}>
          Templates
        </Link>
        <Link to="/#about" onClick={() => setIsOpen(false)}>
          About
        </Link>
        <Link to="/#contact" onClick={() => setIsOpen(false)}>
          Contact
        </Link>
        <Link
          to={account ? "/dashboard" : "/catalog"}
          className="mt-1 inline-flex rounded-full bg-dahlia-rose px-5 py-2.5 text-sm font-bold text-white lg:ml-3"
          onClick={() => setIsOpen(false)}
        >
          {account ? "Dashboard" : "Pilih Template"}
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
