import { useState, useMemo, useRef, useEffect } from "react";
import { CAMPUS_GALLERY_IMAGES } from "../data/galleryImages.js";

/**
 * Renders campus & feature images strictly through a JavaScript Array
 * with interactive category filtering and lightbox modal preview.
 */
function CampusGallery() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeImage, setActiveImage] = useState(null);
  const closeBtnRef = useRef(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(CAMPUS_GALLERY_IMAGES.map((img) => img.category))
    );
    return ["All", ...unique];
  }, []);

  const visibleImages = useMemo(() => {
    if (selectedCategory === "All") return CAMPUS_GALLERY_IMAGES;
    return CAMPUS_GALLERY_IMAGES.filter(
      (img) => img.category === selectedCategory
    );
  }, [selectedCategory]);

  useEffect(() => {
    if (activeImage && closeBtnRef.current) {
      closeBtnRef.current.focus();
    }
    function handleEsc(e) {
      if (e.key === "Escape") setActiveImage(null);
    }
    if (activeImage) {
      window.addEventListener("keydown", handleEsc);
    }
    return () => window.removeEventListener("keydown", handleEsc);
  }, [activeImage]);

  return (
    <section className="section ev-gallery-section" id="gallery">
      <div className="heading">
        <span className="eyebrow">CAMPUS SHOWCASE</span>
        <h2>
          Designed for <span>Better Learning.</span>
        </h2>
        <p>
          Explore how EduVoice connects classroom sessions, lab mentorship, and
          quality analytics across every department.
        </p>
      </div>

      <div className="ev-gallery-filters" role="tablist" aria-label="Gallery categories">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            className={`ev-filter-pill ${
              selectedCategory === cat ? "active" : ""
            }`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="ev-gallery-grid">
        {visibleImages.map((img) => (
          <article
            key={img.id}
            className="ev-gallery-card"
            onClick={() => setActiveImage(img)}
          >
            <div className="ev-gallery-thumb">
              <img src={img.src} alt={img.alt} loading="lazy" />
              <span className="ev-gallery-badge">{img.category}</span>
            </div>
            <div className="ev-gallery-body">
              <h3>{img.title}</h3>
              <p>{img.caption}</p>
            </div>
          </article>
        ))}
      </div>

      {activeImage && (
        <div
          className="login-modal"
          style={{ display: "flex" }}
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveImage(null);
          }}
        >
          <div className="ev-lightbox-box">
            <button
              ref={closeBtnRef}
              type="button"
              className="login-close"
              aria-label="Close preview"
              onClick={() => setActiveImage(null)}
            >
              &times;
            </button>
            <img src={activeImage.src} alt={activeImage.alt} />
            <div className="ev-lightbox-meta">
              <span className="ev-gallery-badge">{activeImage.category}</span>
              <h3>{activeImage.title}</h3>
              <p>{activeImage.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CampusGallery;
