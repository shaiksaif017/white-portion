import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarCheck,
  ClipboardList,
  FileHeart,
  Flower2,
  HeartPulse,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  MonitorSmartphone,
  Quote,
  RefreshCcw,
  Salad,
  ScanLine,
  Stethoscope,
  Trophy,
  UserRound,
  CheckCircle2,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProgramGlide } from "@/components/program-glide";
import { CinematicHero } from "@/components/cinematic-hero";
import nutritionImage from "@/assets/white-portion-nutrition.jpg";
import { brand, organizationJsonLd } from "@/lib/brand";
import { whatsappUrl, WHATSAPP_DEFAULT_MESSAGE, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

const why = [
  {
    icon: ScanLine,
    title: "Assessment first",
    text: "Every program begins with a body composition assessment, so your plan starts from facts, not guesswork.",
  },
  {
    icon: FileHeart,
    title: "Built around your reports",
    text: "We read your blood reports, health history and medications before a single meal is planned.",
  },
  {
    icon: MonitorSmartphone,
    title: "Online or in-clinic",
    text: "Meet us at the Hyderabad clinic or consult online. Same structure, same follow-ups, your choice.",
  },
  {
    icon: RefreshCcw,
    title: "Followed, not forgotten",
    text: "Regular reviews keep the plan matched to your progress, your schedule and how you feel.",
  },
];

const steps = [
  [
    "01",
    "Body composition scan",
    "We measure where you are today, beyond the number on the scale.",
  ],
  [
    "02",
    "Reports & history",
    "Your blood reports, conditions and medications shape what is safe and effective.",
  ],
  [
    "03",
    "Habits & routine",
    "We map your meals, work, sleep and training so the plan fits real life.",
  ],
  [
    "04",
    "Your plan, refined",
    "You get a personalised plan, then follow-ups that adjust it as you progress.",
  ],
];

const conditions = [
  {
    to: "/pcos-nutrition",
    icon: Flower2,
    title: "PCOS / PCOD",
    text: "Nutrition support for insulin resistance, cycles and weight.",
  },
  {
    to: "/womens-wellness",
    icon: HeartPulse,
    title: "Women's wellness",
    text: "Thyroid, metabolic and hormonal health, with lifestyle support.",
  },
  {
    to: "/personalised-diet",
    icon: Salad,
    title: "Personalised diet",
    text: "Weight loss or weight gain, planned around your food and routine.",
  },
  {
    to: "/mens-coaching",
    icon: UserRound,
    title: "Men's health & muscle",
    text: "Muscle building, fat loss and body recomposition.",
  },
  {
    to: "/sports-nutrition",
    icon: Trophy,
    title: "Sports nutrition",
    text: "Fuelling for training, performance and recovery.",
  },
  {
    to: "/programs",
    icon: Stethoscope,
    title: "All programs",
    text: "Five programs, online or in-clinic, for 1, 3 or 6 months.",
  },
];

const faqs = [
  {
    q: "What is the difference between online and in-clinic programs?",
    a: "In-clinic programs include physical consultations and body composition assessment at our Hyderabad clinic. Online programs include video consultations, a digital health assessment, remote progress monitoring and WhatsApp support during working hours.",
  },
  {
    q: "What should I bring to my first assessment?",
    a: "Bring any recent blood reports, a list of medicines and supplements you take, and an honest idea of what you eat on a normal day. If you have no reports, your nutritionist will tell you whether any are worth getting.",
  },
  {
    q: "Does nutrition support replace my doctor's treatment?",
    a: "No. Our nutrition programs work alongside your medical care. Never stop or change a medicine without your doctor. In the Clinical Wellness program we coordinate with your clinician where required.",
  },
  {
    q: "Which duration should I choose?",
    a: "Every program is available for 1, 3 or 6 months. One month is a good way to start; longer programs give more time for follow-ups and steady change. Your nutritionist can help you decide at the first consultation.",
  },
  {
    q: "Are taxes included in the price?",
    a: "Any applicable taxes are shown clearly in the payment summary before you pay.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: brand.title },
      { name: "description", content: brand.description },
      { property: "og:site_name", content: brand.name },
      { property: "og:title", content: brand.title },
      { property: "og:description", content: brand.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: brand.title },
      { name: "twitter:description", content: brand.description },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(organizationJsonLd),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  function submitEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = [
      `Hello ${brand.name}, I'd like to start with a consultation.`,
      `Name: ${formData.get("name")}`,
      `Phone: ${formData.get("phone")}`,
      `Goal: ${formData.get("focus")}`,
      `About my goals: ${formData.get("goals")}`,
    ].join("\n");
    setSubmitted(true);
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress / 100})` }}
        aria-hidden="true"
      />
      <SiteHeader />

      {/* 1 · Hero */}
      <CinematicHero />

      {/* 2 · Programs */}
      <ProgramGlide id="programs" />

      {/* 3 · Why choose White Portion */}
      <section className="wp-section is-white">
        <div className="wp-container">
          <div className="wp-section-head reveal">
            <div>
              <p className="wp-eyebrow">Why White Portion</p>
              <h2 className="wp-h2">
                Care that starts with <em>understanding you.</em>
              </h2>
            </div>
            <p className="wp-lede">
              We are a clinic, not a gym. Your plan is shaped by your measurements, your reports and
              the life you actually live.
            </p>
          </div>
          <div className="why-grid">
            {why.map(({ icon: Icon, title, text }) => (
              <article className="why-card reveal" key={title}>
                <span className="why-ico">
                  <Icon aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4 · How programs work */}
      <section className="wp-section is-dark" id="how-it-works">
        <div className="wp-container">
          <div className="wp-section-head is-center reveal">
            <p className="wp-eyebrow">How programs work</p>
            <h2 className="wp-h2">
              Four steps to a plan <em>that fits.</em>
            </h2>
          </div>
          <ol className="steps" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {steps.map(([n, title, text]) => (
              <li className="step reveal" key={n}>
                <span className="step-num">{n}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5 · Assessment */}
      <section className="wp-section is-ivory">
        <div className="wp-container split">
          <figure className="split-media reveal-img" style={{ margin: 0 }}>
            <img
              src={nutritionImage}
              alt="Balanced meal prepared to a personalised plan"
              width={1440}
              height={1024}
              loading="lazy"
            />
            <figcaption>Nutrition planned around you</figcaption>
          </figure>
          <div className="reveal">
            <p className="wp-eyebrow">Your first assessment</p>
            <h2 className="wp-h2">
              What happens at <em>your first visit.</em>
            </h2>
            <ul className="check-list">
              <li>
                <CheckCircle2 aria-hidden="true" />
                <span>
                  <strong>Body composition and BMI</strong>, measured where available.
                </span>
              </li>
              <li>
                <CheckCircle2 aria-hidden="true" />
                <span>
                  <strong>Health history review</strong>: conditions, medicines and recent blood
                  reports.
                </span>
              </li>
              <li>
                <CheckCircle2 aria-hidden="true" />
                <span>
                  <strong>Food and lifestyle mapping</strong>: what you eat, when, and why.
                </span>
              </li>
              <li>
                <CheckCircle2 aria-hidden="true" />
                <span>
                  <strong>A clear next step</strong>: the program and duration that suit your goal.
                </span>
              </li>
            </ul>
            <Link to="/book-appointment" className="wp-btn wp-btn-secondary">
              Book your assessment <CalendarCheck aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6 · Conditions we support */}
      <section className="wp-section is-white">
        <div className="wp-container">
          <div className="wp-section-head reveal">
            <div>
              <p className="wp-eyebrow">What we help with</p>
              <h2 className="wp-h2">
                Support for <em>every goal.</em>
              </h2>
            </div>
            <Link to="/programs" className="text-link">
              All programs <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          <div className="cond-grid reveal">
            {conditions.map(({ to, icon: Icon, title, text }) => (
              <Link to={to} className="cond" key={to}>
                <span className="cond-top">
                  <Icon aria-hidden="true" />
                  <ArrowUpRight className="arrow" aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · Success stories */}
      <section className="wp-section is-beige">
        <div className="wp-container">
          <div className="stories-card reveal">
            <span className="quote">
              <Quote aria-hidden="true" />
            </span>
            <div>
              <p className="wp-eyebrow">Success stories</p>
              <h3>Real journeys, shared with consent.</h3>
              <p>
                We publish client stories only with their written permission. Until then, follow our
                work and progress updates on Instagram.
              </p>
            </div>
            <a
              href={brand.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="wp-btn wp-btn-secondary"
            >
              Follow on Instagram <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 8 · FAQ */}
      <section className="wp-section is-ivory" id="faq">
        <div className="wp-container">
          <div className="wp-section-head is-center reveal">
            <p className="wp-eyebrow">Questions</p>
            <h2 className="wp-h2">
              Before you <em>begin.</em>
            </h2>
          </div>
          <div className="faq">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="reveal">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9 · Final CTA */}
      <section className="wp-section cta-band" id="contact">
        <div className="wp-container cta-grid">
          <div className="reveal is-dark">
            <p className="wp-eyebrow on-dark">Start today</p>
            <h2 className="wp-h2">
              Your plan starts with <em>one conversation.</em>
            </h2>
            <p className="wp-lede">
              Tell us your goal and we will suggest the right program, online or at the clinic.
            </p>
            <ul className="cta-contact">
              <li>
                <MapPin aria-hidden="true" /> {brand.address}
              </li>
              <li>
                <MessageCircle aria-hidden="true" />
                <a
                  href={whatsappUrl(WHATSAPP_DEFAULT_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li>
                <Mail aria-hidden="true" />
                <a href={`mailto:${brand.email}`}>{brand.email}</a>
              </li>
            </ul>
          </div>

          <form className="wp-form reveal" onSubmit={submitEnquiry}>
            <h3>Request a consultation</h3>
            <div className="wp-field">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" autoComplete="name" required />
            </div>
            <div className="wp-field">
              <label htmlFor="phone">Mobile number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                pattern="[0-9+ ]{10,15}"
                title="Enter a 10-digit mobile number"
                required
              />
            </div>
            <div className="wp-field">
              <label htmlFor="focus">Your main goal</label>
              <select id="focus" name="focus" defaultValue="" required>
                <option value="" disabled>
                  Choose a goal
                </option>
                <option>Weight loss</option>
                <option>Weight gain</option>
                <option>PCOS / women's health</option>
                <option>Muscle building</option>
                <option>Fat loss</option>
                <option>Diabetes / clinical nutrition</option>
                <option>General wellness</option>
              </select>
            </div>
            <div className="wp-field">
              <label htmlFor="goals">Anything we should know?</label>
              <textarea id="goals" name="goals" rows={3} placeholder="Optional" />
            </div>
            <button type="submit" className="wp-btn wp-btn-primary wp-btn-block">
              Continue on WhatsApp <ArrowUpRight aria-hidden="true" />
            </button>
            {submitted && (
              <p className="wp-form-status" role="status">
                Your message is ready in WhatsApp. Tap send to reach our team.
              </p>
            )}
            <p className="wp-form-note">
              <Leaf
                aria-hidden="true"
                style={{
                  display: "inline",
                  width: 14,
                  height: 14,
                  marginRight: 6,
                  color: "var(--wp-emerald)",
                }}
              />
              Your details go into a WhatsApp message you review before sending. Nothing is stored
              on this site.
            </p>
            <p className="wp-form-note" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <ClipboardList
                aria-hidden="true"
                style={{ width: 14, height: 14, color: "var(--wp-emerald)" }}
              />
              Prefer to pick a time yourself?{" "}
              <Link to="/book-appointment" className="text-link" style={{ fontSize: 13 }}>
                Book online
              </Link>
            </p>
          </form>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
