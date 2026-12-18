"use client";

import { useState } from "react";
import Image from "next/image";
import { PlayCircle, X, Expand, Images } from "lucide-react";

export default function PropertyGallery({ images = [], video = null, title }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages = images.length > 0 ? images : [{ url: "/images/hero-himalayas.jpg", alt: title }];
  const current = safeImages[activeIndex] || safeImages[0];

  return (
    <div>
      {/* Main Frame */}
      <div
        className="position-relative rounded-3 overflow-hidden border mb-3"
        style={{
          aspectRatio: "16 / 9",
          borderColor: "var(--him-border)",
          backgroundColor: "var(--him-surface-muted)",
        }}
      >
        <Image
          src={current.url}
          alt={current.alt || title}
          fill
          priority
          sizes="(max-width: 992px) 100vw, 66vw"
          style={{ objectFit: "cover" }}
        />

        <div className="position-absolute bottom-0 end-0 p-3 d-flex gap-2">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="btn btn-sm d-inline-flex align-items-center gap-2 bg-white border shadow-sm fw-semibold"
            style={{ borderRadius: "var(--him-radius-sm)", color: "var(--him-text-primary)" }}
          >
            <Expand size={15} />
            <span>View Gallery ({safeImages.length})</span>
          </button>
        </div>
      </div>

      {/* Thumbnails Row */}
      <div className="d-flex flex-wrap align-items-center gap-2">
        {safeImages.map((img, idx) => (
          <button
            key={`${img.url}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="position-relative overflow-hidden rounded-2 p-0 border"
            style={{
              width: "108px",
              height: "70px",
              borderWidth: activeIndex === idx ? "2px" : "1px",
              borderColor: activeIndex === idx ? "var(--him-green-700)" : "var(--him-border)",
              opacity: activeIndex === idx ? 1 : 0.78,
            }}
            aria-label={`Select image ${idx + 1}`}
          >
            <Image
              src={img.url}
              alt={img.alt || `${title} view ${idx + 1}`}
              fill
              sizes="108px"
              style={{ objectFit: "cover" }}
            />
          </button>
        ))}

        {video && (
          <div
            className="d-flex align-items-center gap-2 px-3 py-2 rounded-2 border ms-md-auto"
            style={{
              backgroundColor: "var(--him-offwhite)",
              borderColor: "var(--him-border)",
              minHeight: "70px",
            }}
          >
            <PlayCircle size={24} style={{ color: "var(--him-green-700)" }} />
            <div className="small">
              <div className="fw-semibold" style={{ color: "var(--him-text-primary)" }}>
                {video.title} ({video.duration})
              </div>
              <div style={{ color: "var(--him-text-muted)", fontSize: "0.78rem" }}>
                {video.note}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center p-3 p-md-5"
          style={{ backgroundColor: "rgba(17, 20, 18, 0.92)", zIndex: 1080 }}
          role="dialog"
          aria-modal="true"
          aria-label="Property image gallery"
        >
          <div className="w-100 d-flex justify-content-between align-items-center mb-3" style={{ maxWidth: "1000px" }}>
            <div className="text-white small d-flex align-items-center gap-2">
              <Images size={16} />
              <span>
                {activeIndex + 1} / {safeImages.length} — {current.alt || title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
              aria-label="Close gallery"
            >
              <X size={16} />
              <span>Close</span>
            </button>
          </div>

          <div
            className="position-relative w-100 rounded-3 overflow-hidden"
            style={{ maxWidth: "1000px", aspectRatio: "16 / 9" }}
          >
            <Image
              src={current.url}
              alt={current.alt || title}
              fill
              sizes="100vw"
              style={{ objectFit: "contain" }}
            />
          </div>

          <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
            {safeImages.map((img, idx) => (
              <button
                key={`lb-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`btn btn-sm ${activeIndex === idx ? "btn-light" : "btn-outline-light"}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
