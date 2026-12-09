
import {
  Palette,
  Smartphone,
  HeartHandshake,
} from "lucide-react";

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
    <section className="bg-dahlia-cream px-6 py-20 md:px-12" id="about">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold tracking-[0.24em] text-dahlia-rose">WHY CHOOSE DAHLIA</span>
        <h2>More Than Just an Invitation</h2>
        <p>
          We make sharing your happiest moments simple and beautiful.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl gap-5 md:grid-cols-3">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <article className="rounded-3xl bg-white p-8 text-center shadow-[0_14px_40px_rgba(77,55,52,.07)]" key={benefit.title}>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-dahlia-cream text-dahlia-rose">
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
