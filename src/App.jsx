
import GradientButton from "./components/kokonutui/gradient-button";
import { CrowdCanvas } from "./components/ui/skiper-ui/skiper39";
import FlowField from "./components/FlowField";
import CardFlip from "./components/kokonutui/card-flip";
import SlideToConfirm from "./components/kokonutui/slide-to-confirm";

import { useState, useEffect } from "react";
import { motion, LayoutGroup } from "motion/react";

import "./App.css";

/* NAVIGATION */

const NAV_TABS = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];

/* ABOUT WORDS */

const ABOUT_WORDS = [
  "BUILD",
  "DEVELOP",
  "DESIGN",
  "AUTOMATE",
  "CREATE",
  "INNOVATE",
];

/* SERVICES WIZARD OPTIONS */

const serviceOptions = [
  "Website Development",
  "Mobile Applications",
  "Custom Software",
  "AI & Automation",
  "UI/UX & Branding",
];

/*
 * Indicative budget bands for each service.
 * The final band is open-ended. These are enquiry ranges, not fixed quotes.
 */
const serviceBudgetTiers = {
  "Website Development": [
    [10000, 25000],
    [25000, 50000],
    [50000, 100000],
    [100000, null],
  ],
  "Mobile Applications": [
    [25000, 50000],
    [50000, 100000],
    [100000, 200000],
    [200000, null],
  ],
  "Custom Software": [
    [30000, 75000],
    [75000, 150000],
    [150000, 300000],
    [300000, null],
  ],
  "AI & Automation": [
    [15000, 40000],
    [40000, 100000],
    [100000, 200000],
    [200000, null],
  ],
  "UI/UX & Branding": [
    [5000, 15000],
    [15000, 30000],
    [30000, 60000],
    [60000, null],
  ],
};

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

/*
 * For multiple services, add the matching tier ranges together.
 * This gives the client a combined project budget instead of showing
 * the price band for only one of their selected services.
 */
const getBudgetOptions = (selectedServices) => {
  if (selectedServices.length === 0) return [];

  const combinedTiers = [0, 1, 2, 3].map((tierIndex) =>
    selectedServices.reduce(
      (total, service) => {
        const [minimum, maximum] = serviceBudgetTiers[service][tierIndex];
        total.minimum += minimum;
        if (maximum !== null) total.maximum += maximum;
        return total;
      },
      { minimum: 0, maximum: 0 }
    )
  );

  return [
    `${formatINR(combinedTiers[0].minimum)} – ${formatINR(combinedTiers[0].maximum)}`,
    `${formatINR(combinedTiers[1].minimum)} – ${formatINR(combinedTiers[1].maximum)}`,
    `${formatINR(combinedTiers[2].minimum)} – ${formatINR(combinedTiers[2].maximum)}`,
    `${formatINR(combinedTiers[3].minimum)} and above`,
    "Let's discuss",
  ];
};

const themeOptions = [
  "Minimal",
  "Modern",
  "Luxury",
  "Corporate",
  "Creative",
  "Futuristic",
  "Not sure yet",
];

/* NAVIGATION COMPONENT */

function ContinuousTabs() {
  const [active, setActive] = useState("top");

  useEffect(() => {
    const sectionIds = ["home", "about", "services", "contact"];

    const updateActiveTab = () => {
      const marker = window.scrollY + window.innerHeight * 0.4;
      let current = "top";

      sectionIds.forEach((sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) return;

        const sectionTop =
          section.getBoundingClientRect().top + window.scrollY;

        if (sectionTop <= marker) {
          current = sectionId === "home" ? "top" : sectionId;
        }
      });

      setActive(current);
    };

    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(() => {
        updateActiveTab();
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", updateActiveTab);
    updateActiveTab();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateActiveTab);
    };
  }, []);

  const handleChange = (id) => {
    const targetId = id === "top" ? "home" : id;

    document.getElementById(targetId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setActive(id);
  };

  return (
    <LayoutGroup>
      <nav className="continuous-tabs" aria-label="Main navigation">
        {NAV_TABS.map((tab) => {
          const isActive = active === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleChange(tab.id)}
              className={`tab-button ${isActive ? "is-active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="gemnix-active-pill"
                  className="active-pill"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 30,
                    mass: 0.9,
                  }}
                />
              )}

              <motion.span layout="position" className="tab-label">
                {tab.label}
              </motion.span>
            </button>
          );
        })}
      </nav>
    </LayoutGroup>
  );
}

/* ABOUT TYPEWRITER COMPONENT */

function AboutDynamicText() {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const currentWord = ABOUT_WORDS[wordIndex];
    let delay = deleting ? 55 : 110;

    if (!deleting && displayText === currentWord) {
      delay = 1300;
    }

    const timer = window.setTimeout(() => {
      if (!deleting) {
        if (displayText.length < currentWord.length) {
          setDisplayText(
            currentWord.slice(0, displayText.length + 1)
          );
        } else {
          setDeleting(true);
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(displayText.slice(0, -1));
        } else {
          setDeleting(false);
          setWordIndex(
            (previous) => (previous + 1) % ABOUT_WORDS.length
          );
        }
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [displayText, deleting, wordIndex]);

  return (
    <span className="about-dynamic-word" aria-live="polite">
      {displayText}
      <span className="about-typewriter-cursor" aria-hidden="true">
        |
      </span>
    </span>
  );
}

/* MAIN APP */

function App() {
  /* SERVICES WIZARD STATE */

  const [serviceChoices, setServiceChoices] = useState([]);
  const [selectedBudget, setSelectedBudget] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("");
  const [serviceStep, setServiceStep] = useState(1);

  /* GEMNIX CINEMATIC INTRO */

  const [introPhase, setIntroPhase] = useState("logo");

  useEffect(() => {
    // Skip the intro for reduced-motion users.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntroPhase("done");
      return;
    }

    const timers = [];

    // Logo fades away after its 3-second glow.
    timers.push(
      window.setTimeout(() => {
        setIntroPhase("exit");
      }, 3900)
    );

    // Begin the homepage growing animation.
    timers.push(
      window.setTimeout(() => {
        setIntroPhase("home");
      }, 4800)
    );

    // Finish the reveal and restore normal page interaction.
timers.push(window.setTimeout(() => setIntroPhase("done"), 5100));

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  /* SERVICE SELECTION */

  const toggleService = (service) => {
    setServiceChoices((previous) =>
      previous.includes(service)
        ? previous.filter((item) => item !== service)
        : [...previous, service]
    );

    // A changed service combination needs a fresh matching budget choice.
    setSelectedBudget("");
  };

  const dynamicBudgetOptions = getBudgetOptions(serviceChoices);

  /* WHATSAPP REDIRECT FROM SERVICES WIZARD */

  const openWhatsApp = () => {
    if (
      serviceChoices.length === 0 ||
      !selectedBudget ||
      !selectedTheme
    ) {
      return;
    }

    const message = [
      "Hello GEMNIX Technologies!",
      "",
      "I'm interested in your services.",
      "",
      `Services: ${serviceChoices.join(", ")}`,
      `Budget: ${selectedBudget}`,
      `Preferred Theme: ${selectedTheme}`,
      "",
      "I'd like to discuss my project.",
    ].join("\n");

    const whatsappURL =
      `https://wa.me/919042264356?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="website" id="top">

      {/* GEMNIX CINEMATIC INTRO */}

      {introPhase !== "done" && introPhase !== "home" && (
        <div
          className={`gemnix-intro ${introPhase}`}
          aria-hidden="true"
        >
          <img
            className="intro-logo"
            src="/images/gemnix-wordmark.webp"
            alt=""
            draggable="false"
          />
        </div>
      )}

      {/* GLOBAL BACKGROUND PARTICLES */}

      <FlowField
        className="gemnix-wind"
        density={1.15}
        speed={0.7}
        interactive={true}
      />

      {/* HOME */}

      <section
        className={`hero ${introPhase === "home" ? "hero-growing" : ""}`}
        id="home"
      >
        <div className="hero-light">
          <div className="hero-light-core"></div>
        </div>

        <div className="hero-glow"></div>

        <header className="navbar">
          <a href="#top" className="brand-logo">
            <img
              src="/images/gemnix-wordmark.webp"
              alt="GEMNIX"
            />
          </a>

          <ContinuousTabs />
        </header>

        <div className="hero-content">
          <div className="hero-label">
            <span className="status-dot"></span>
            INDEPENDENT DIGITAL STUDIO
          </div>

          <h1 className="hero-title">GEMNIX</h1>
        </div>

        <div className="hero-footer">
          <span>DESIGN · DEVELOPMENT · INTELLIGENCE</span>
          <span>CHENNAI, INDIA — WORLDWIDE</span>
        </div>
      </section>

      {/* ABOUT */}

      <section className="about-section" id="about">
        <div className="about-content">
          <span className="about-eyebrow">
            TECHNOLOGY MEETS IMAGINATION
          </span>

          <div className="about-dynamic-heading">
            <h2>WHAT DO WE DO?</h2>

            <div className="about-animated-line">
              <span className="about-we-text">WE</span>
              <AboutDynamicText />
              <span className="about-word-period">.</span>
            </div>
          </div>

          <div className="about-description">
            <p>
              GEMNIX Technologies is an independent technology
              and creative studio combining development,
              artificial intelligence and design to create
              meaningful digital experiences.
            </p>

            <p>
              We turn ambitious ideas into purposeful solutions
              through thoughtful engineering, creativity and
              a constant drive to explore what's possible.
            </p>
          </div>
        </div>

        <img
          className="about-symbol"
          src="/images/gemnix-symbol.webp"
          alt=""
        />
      </section>

      {/* SERVICES — PROJECT ENQUIRY WIZARD */}

      <section className="services-section" id="services">
        <div className="section-label">
          LET'S BUILD SOMETHING
        </div>

        <div className="services-heading">
          <h2>
            LET'S START
            <br />
            WITH AN IDEA.
          </h2>

          <p>
            Tell us a little about your project.
            We'll help you bring it to life.
          </p>
        </div>

        <div className="service-wizard">

          {/* PROGRESS NAVIGATION */}

          <div className="wizard-progress">
            {[1, 2, 3].map((step) => (
              <button
                key={step}
                type="button"
                className={`wizard-progress-step ${
                  serviceStep === step ? "active" : ""
                } ${serviceStep > step ? "completed" : ""}`}
                onClick={() => {
                  if (
                    step === 1 ||
                    (step === 2 && serviceChoices.length > 0) ||
                    (
                      step === 3 &&
                      serviceChoices.length > 0 &&
                      selectedBudget
                    )
                  ) {
                    setServiceStep(step);
                  }
                }}
              >
                <span>{step}</span>
                {["Services", "Budget", "Style"][step - 1]}
              </button>
            ))}
          </div>

          {/* STEP 1 — SERVICES */}

          {serviceStep === 1 && (
            <div className="wizard-content">
              <span className="wizard-kicker">
                01 / WHAT DO YOU NEED?
              </span>

              <h3>Choose your services.</h3>

              <p className="wizard-hint">
                Select one or more services for your project.
              </p>

              <div className="wizard-options">
                {serviceOptions.map((service) => (
                  <button
                    type="button"
                    key={service}
                    className={`wizard-option ${
                      serviceChoices.includes(service)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => toggleService(service)}
                  >
                    <span>{service}</span>

                    <span className="wizard-check">
                      {serviceChoices.includes(service) ? "✓" : "+"}
                    </span>
                  </button>
                ))}
              </div>

              <GradientButton
                disabled={serviceChoices.length === 0}
                onClick={() => setServiceStep(2)}
              >
                CONTINUE ↗
              </GradientButton>
            </div>
          )}

          {/* STEP 2 — BUDGET */}

          {serviceStep === 2 && (
            <div className="wizard-content">
              <span className="wizard-kicker">
                02 / YOUR INVESTMENT
              </span>

              <h3>What's your budget?</h3>

              <p className="wizard-hint">
                Budget ranges are adjusted to match your selected
                {serviceChoices.length > 1 ? " services" : " service"}.
                These are indicative project ranges.
              </p>

              <div className="wizard-options">
                {dynamicBudgetOptions.map((budget) => (
                  <button
                    type="button"
                    key={budget}
                    className={`wizard-option ${
                      selectedBudget === budget ? "selected" : ""
                    }`}
                    onClick={() => setSelectedBudget(budget)}
                  >
                    <span>{budget}</span>

                    <span className="wizard-check">
                      {selectedBudget === budget ? "✓" : "+"}
                    </span>
                  </button>
                ))}
              </div>

              <div className="wizard-actions">
                <button
                  type="button"
                  className="wizard-back"
                  onClick={() => setServiceStep(1)}
                >
                  ← BACK
                </button>

                <button
                  type="button"
                  className="wizard-next"
                  disabled={!selectedBudget}
                  onClick={() => setServiceStep(3)}
                >
                  CONTINUE <span>↗</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — THEME */}

          {serviceStep === 3 && (
            <div className="wizard-content">
              <span className="wizard-kicker">
                03 / THE VISUAL DIRECTION
              </span>

              <h3>Choose your style.</h3>

              <p className="wizard-hint">
                What kind of look and feel do you have in mind?
              </p>

              <div className="wizard-options wizard-theme-options">
                {themeOptions.map((theme) => (
                  <button
                    type="button"
                    key={theme}
                    className={`wizard-option ${
                      selectedTheme === theme ? "selected" : ""
                    }`}
                    onClick={() => setSelectedTheme(theme)}
                  >
                    <span>{theme}</span>

                    <span className="wizard-check">
                      {selectedTheme === theme ? "✓" : "+"}
                    </span>
                  </button>
                ))}
              </div>

              <div className="wizard-actions">
                <button
                  type="button"
                  className="wizard-back"
                  onClick={() => setServiceStep(2)}
                >
                  ← BACK
                </button>

                <SlideToConfirm
                  label="CONTACT US"
                  confirmingLabel="Opening WhatsApp"
                  doneLabel="WHATSAPP OPENED"
                  resetAfter={null}
                  disabled={!selectedTheme}
                  className="gemnix-contact-slider"
                  onConfirm={openWhatsApp}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CONTACT */}

      <section className="contact-section" id="contact">
        <div className="contact-layout">

          <div className="contact-copy">
            <span className="contact-eyebrow">
              HAVE SOMETHING IN MIND?
            </span>

            <h2 className="contact-heading">
              CONTACT
              <br />
              US.
            </h2>

            <p className="contact-description">
              Have an idea, a project or an opportunity?
              Let's turn it into something meaningful.
            </p>

            <a
              className="contact-whatsapp-button"
              href="https://wa.me/919042264356"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact GEMNIX Technologies on WhatsApp"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M20.52 3.48A11.8 11.8 0 0 0 12.13 0C5.6 0 .28 5.32.28 11.85c0 2.09.55 4.13 1.6 5.93L.17 24l6.38-1.67a11.85 11.85 0 0 0 5.58 1.42h.01c6.53 0 11.85-5.32 11.85-11.85a11.8 11.8 0 0 0-3.47-8.42ZM12.14 21.7a9.86 9.86 0 0 1-5.02-1.37l-.36-.21-3.78.99 1.01-3.68-.23-.38a9.84 9.84 0 1 1 8.38 4.65Zm5.4-7.37c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.1 4.49.71.3 1.27.49 1.7.62.71.22 1.36.19 1.87.11.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
              </svg>

              CHAT WITH US ON WHATSAPP
            </a>
          </div>

          <div className="contact-card-area">
            <CardFlip
              axis="y"
              label="GEMNIX Technologies business card"
              className="gemnix-business-card"
              faceClassName="gemnix-business-card-face"
              front={
                <img
                  src="/images/gemnix-card-front.webp"
                  alt="GEMNIX Technologies business card front"
                  className="gemnix-card-image"
                  draggable="false"
                />
              }
              back={
                <img
                  src="/images/gemnix-card-back.webp"
                  alt="GEMNIX Technologies business card back"
                  className="gemnix-card-image"
                  draggable="false"
                />
              }
            />
          </div>

        </div>
      </section>

      {/* FOOTER */}

      <footer className="footer">

        {/* CROWD BACKGROUND */}

        <div
          className="footer-crowd"
          aria-label="Animated crowd illustration"
        >
          <CrowdCanvas
            src="/images/peeps/all-peeps.png"
            rows={15}
            cols={7}
          />
        </div>

        {/* GLASS FOOTER CONTENT */}

        <div className="footer-glass">

          <div className="footer-top">

            {/* BRAND */}

            <div className="footer-brand">
              <img
                src="/images/gemnix-wordmark.webp"
                alt="GEMNIX Technologies"
              />

              <p>
                Technology meets imagination.
                <br />
                We build what moves the world forward.
              </p>
            </div>

            {/* WHAT WE DO */}

            <div className="footer-column">
              <span className="footer-heading">WHAT WE DO</span>

              <a href="#services">Web Development</a>
              <a href="#services">Mobile Applications</a>
              <a href="#services">Custom Software</a>
              <a href="#services">AI Agents & Automation</a>
              <a href="#services">UI/UX Design</a>
              <a href="#services">Branding & Graphic Design</a>
            </div>

            {/* GET IN TOUCH */}

            <div className="footer-column">
              <span className="footer-heading">GET IN TOUCH</span>

              <a href="mailto:gemnixtechnologies@gmail.com">
                gemnixtechnologies@gmail.com
              </a>

              <a href="tel:+919042264356">
                +91 90422 64356
              </a>

              <a
                href="https://wa.me/919042264356"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>

              <a
                href="https://www.instagram.com/17_s_gokul/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram · @17_s_gokul
              </a>

              <span>Chennai, India</span>
              <span>Working Worldwide</span>
            </div>

          </div>

          {/* ORIGINAL GEMNIX WORDMARK WATERMARK */}

          <div className="footer-watermark">
            <img
              src="/images/gemnix-wordmark.webp"
              alt="GEMNIX Technologies"
            />
          </div>

          {/* FOOTER BOTTOM */}

          <div className="footer-bottom">
            <span>
              © 2026 GEMNIX TECHNOLOGIES. ALL RIGHTS RESERVED.
            </span>

            <span>
              DESIGNED WITH INTENTION. BUILT FOR TOMORROW.
            </span>

            <a href="#top">
              BACK TO TOP ↑
            </a>
          </div>

        </div>
      </footer>

    </main>
  );
}

export default App;
