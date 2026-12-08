
import {
  Palette,
  Smartphone,
  HeartHandshake,
} from "lucide-react";
import "./HomeSections.css";

const benefits = [
  {
    icon: Palette,
    title: "Elegant Designs",
    description:
      "Beautiful and carefully designed invitations for your memorable moments.",
  },
  {
    icon: Smartphone,
    title: "Easy to Share",
    description:
      "Share your invitation through WhatsApp and social media with one link.",
  },
  {
    icon: HeartHandshake,
    title: "Personal Touch",
    description:
      "Choose ready-made templates or request a custom invitation design.",
  },
];

function WhyDahlia() {
  return (
    <section className="why-section" id="about">
      <div className="section-heading">
        <span className="section-label">WHY CHOOSE DAHLIA</span>
        <h2>More Than Just an Invitation</h2>
        <p>
          We make sharing your happiest moments simple and beautiful.
        </p>
      </div>

      <div className="benefit-grid">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <article className="benefit-card" key={benefit.title}>
              <div className="benefit-icon">
                <Icon size={25} strokeWidth={1.5} />
              </div>

              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default WhyDahlia;
