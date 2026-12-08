import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";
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
    <header className="navbar">
      <a href="/" className="navbar-logo">
        <image src={icon} alt="Dahlia Logo" width="32" height="32" />
        dahlia<span>.</span>
      </a>

      <button
        className="menu-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle navigation"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <nav className={`navbar-menu ${isOpen ? "active" : ""}`}>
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
          className="navbar-button"
          onClick={() => setIsOpen(false)}
        >
          {account ? "Dashboard" : "Pilih Template"}
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
