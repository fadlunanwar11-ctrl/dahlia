
import { Camera, MessageCircle } from "lucide-react";

function Footer() {
  return (
    <footer className="site-footer bg-dahlia-text px-6 py-14 text-white md:px-12" id="contact">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 md:flex-row">
        <div>
          <a href="/" className="site-footer-brand text-3xl font-bold">
            dahlia<span>.</span>
          </a>

          <p>
            Hari istimewa, cerita yang selalu dikenang.
            <br />
            Undangan digital yang dirancang dengan penuh perhatian.
          </p>
        </div>

        <div className="space-y-3">
          <h3>Temukan Dahlia</h3>

          <a href="https://instagram.com/" target="_blank" rel="noreferrer">
            <Camera size={17} />
            Instagram
          </a>

          <a href="https://wa.me/" target="_blank" rel="noreferrer">
            <MessageCircle size={17} />
            WhatsApp
          </a>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col justify-between border-t border-white/10 pt-6 text-xs text-white/60 md:flex-row">
        <p>© {new Date().getFullYear()} Dahlia. All rights reserved.</p>
        <p>Dirancang dengan cinta untuk hari istimewa kalian.</p>
      </div>
    </footer>
  );
}

export default Footer;
