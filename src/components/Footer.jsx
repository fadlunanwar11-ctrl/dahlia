
import { Camera, MessageCircle } from "lucide-react";
import "./HomeSections.css";

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-content">
        <div>
          <a href="#home" className="footer-logo">
            dahlia<span>.</span>
          </a>

          <p>
            Make Your Special Day Memorable.
            <br />
            Beautiful digital invitations for your special moments.
          </p>
        </div>

        <div className="footer-contact">
          <h3>Get in Touch</h3>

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

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Dahlia. All rights reserved.</p>
        <p>Made with love for your special day.</p>
      </div>
    </footer>
  );
}

export default Footer;
