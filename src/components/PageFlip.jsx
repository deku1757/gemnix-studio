
import {
  forwardRef,
  useCallback,
  useRef,
  useState,
} from "react";

import HTMLFlipBook from "react-pageflip";
import "./PageFlip.css";

/* ==========================================
   GEMNIX — ABOUT US CONTENT
========================================== */

const aboutPages = [
  {
    type: "cover",
    label: "ABOUT / 2026",
  },
  {
    type: "about",
    number: "01",
    eyebrow: "THE PEOPLE BEHIND THE IDEAS",
    title: "WHO WE ARE.",
    description:
      "GEMNIX Technologies is a creative technology studio driven by curiosity, imagination and a passion for building meaningful digital experiences.",
    detail:
      "We bring technology and creativity together to transform ambitious ideas into purposeful digital products.",
    keyword: "CREATIVITY × TECHNOLOGY",
  },
  {
    type: "about",
    number: "02",
    eyebrow: "LOOKING BEYOND TODAY",
    title: "OUR VISION.",
    description:
      "To create a future where technology makes possibilities limitless and every ambitious idea has the opportunity to become reality.",
    detail:
      "We envision a digital world shaped by innovation, thoughtful design and meaningful experiences.",
    keyword: "IMAGINE WITHOUT LIMITS",
  },
  {
    type: "about",
    number: "03",
    eyebrow: "WHY WE EXIST",
    title: "OUR MISSION.",
    description:
      "To empower businesses and individuals with thoughtfully engineered digital solutions that solve real problems and create lasting value.",
    detail:
      "From the first idea to the final experience, we focus on making every detail count.",
    keyword: "IDEAS INTO IMPACT",
  },
  {
    type: "about",
    number: "04",
    eyebrow: "WHAT GUIDES US",
    title: "OUR VALUES.",
    description:
      "Curiosity keeps us exploring. Creativity helps us see differently. Collaboration makes us stronger. Innovation pushes us forward.",
    detail:
      "We believe great work comes from asking better questions, staying open to possibilities and building together.",
    keyword: "CREATE · COLLABORATE · EVOLVE",
  },
  {
    type: "closing",
    label: "THE NEXT CHAPTER",
  },
];

/* ==========================================
   INDIVIDUAL BOOK PAGE
========================================== */

const FlipPage = forwardRef(function FlipPage({ page }, ref) {
  return (
    <div
      className={`gemnix-book-page ${page.type}`}
      ref={ref}
    >
      {/* COVER */}

      {page.type === "cover" && (
        <div className="book-cover-content">
          <div className="book-page-topline">
            <span>GEMNIX TECHNOLOGIES</span>
            <span>{page.label}</span>
          </div>

          <div className="book-cover-center">
            <span className="book-logo-mark">G.</span>

            <h2>
              BEYOND
              <br />
              THE
              <br />
              ORDINARY.
            </h2>

            <p>
              TECHNOLOGY MEETS IMAGINATION.
              <br />
              THIS IS GEMNIX.
            </p>
          </div>

          <div className="book-page-bottomline">
            <span>OUR STORY</span>
            <span>VOL. 01 — INDIA</span>
          </div>
        </div>
      )}

      {/* ABOUT US PAGES */}

      {page.type === "about" && (
        <div className="book-about-content">
          <div className="book-page-topline">
            <span>GEMNIX / ABOUT US</span>
            <span>{page.number} — 04</span>
          </div>

          <div className="book-about-main">
            <span className="book-eyebrow">
              {page.eyebrow}
            </span>

            <span className="book-about-number">
              {page.number}
            </span>

            <h2>{page.title}</h2>

            <div className="book-accent-line" />

            <p className="book-description">
              {page.description}
            </p>

            <p className="book-detail">
              {page.detail}
            </p>
          </div>

          <div className="book-page-bottomline">
            <span>{page.keyword}</span>
            <span>GEMNIX TECHNOLOGIES</span>
          </div>
        </div>
      )}

      {/* CLOSING PAGE */}

      {page.type === "closing" && (
        <div className="book-closing-content">
          <div className="book-page-topline">
            <span>GEMNIX TECHNOLOGIES</span>
            <span>{page.label}</span>
          </div>

          <div className="book-closing-center">
            <span className="book-logo-mark">G.</span>

            <p>THE NEXT CHAPTER STARTS WITH YOU</p>

            <h2>
              LET&apos;S BUILD
              <br />
              WHAT&apos;S NEXT.
            </h2>

            <a href="#contact">
              START A CONVERSATION ↗
            </a>
          </div>

          <div className="book-page-bottomline">
            <span>GEMNIX TECHNOLOGIES</span>
            <span>2026</span>
          </div>
        </div>
      )}
    </div>
  );
});

/* ==========================================
   NAVIGATION BUTTONS
========================================== */

function NavigationButton({
  children,
  label,
  disabled,
  onClick,
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/* ==========================================
   MAIN PAGE FLIP COMPONENT
========================================== */

export default function PageFlip() {
  const bookRef = useRef(null);

  const [currentPage, setCurrentPage] = useState(0);

  const totalPages = aboutPages.length;

  /* Go to next page */

  const goNext = useCallback(() => {
    const book = bookRef.current;

    if (!book) return;

    book.pageFlip().flipNext();
  }, []);

  /* Go to previous page */

  const goPrevious = useCallback(() => {
    const book = bookRef.current;

    if (!book) return;

    book.pageFlip().flipPrev();
  }, []);

  /* Update page counter */

  const handlePageChange = useCallback((event) => {
    setCurrentPage(event.data);
  }, []);

  return (
    <section
      className="gemnix-portfolio"
      id="about"
    >
      {/* SECTION HEADING */}

      <div className="portfolio-heading">
        <div>
          <span className="portfolio-eyebrow">
            GEMNIX TECHNOLOGIES — OUR STORY
          </span>

          <h2>
            BEHIND THE <span>IDEAS.</span>
          </h2>
        </div>

        <p>
          Every idea has a story.
          <br />
          Here&apos;s a little of ours.
        </p>
      </div>

      {/* BOOK */}

      <div className="portfolio-book-area">
        <div className="portfolio-book-frame">

          <HTMLFlipBook
            ref={bookRef}
            className="gemnix-flipbook"

            /* Book dimensions */
            width={400}
            height={540}
            size="stretch"
            minWidth={260}
            maxWidth={400}
            minHeight={350}
            maxHeight={540}

            /* Initial state */
            startPage={0}
            showCover={true}

            /* Page turning physics */
            flippingTime={900}
            drawShadow={true}
            maxShadowOpacity={0.55}
            showPageCorners={true}
            disableFlipByClick={false}

            /* Responsive settings */
            usePortrait={true}
            autoSize={true}
            mobileScrollSupport={true}

            /* Interaction */
            useMouseEvents={true}
            clickEventForward={true}
            swipeDistance={25}

            /* Events */
            onFlip={handlePageChange}
          >
            {aboutPages.map((page, index) => (
              <FlipPage
                key={`${page.type}-${index}`}
                page={page}
              />
            ))}
          </HTMLFlipBook>

        </div>

        {/* BOOK CONTROLS */}

        <div className="portfolio-controls">

          <NavigationButton
            label="Previous page"
            disabled={currentPage === 0}
            onClick={goPrevious}
          >
            ←
          </NavigationButton>

          <div
            className="portfolio-counter"
            aria-live="polite"
          >
            <span>
              {String(currentPage + 1).padStart(2, "0")}
            </span>

            <i />

            <span>
              {String(totalPages).padStart(2, "0")}
            </span>
          </div>

          <NavigationButton
            label="Next page"
            disabled={currentPage >= totalPages - 1}
            onClick={goNext}
          >
            →
          </NavigationButton>

        </div>

        <span className="portfolio-hint">
          DRAG A CORNER OR TURN THE PAGE
        </span>

      </div>
    </section>
  );
}
