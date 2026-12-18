"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function FaqAccordion({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="d-flex flex-column gap-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="rounded-3 border bg-white overflow-hidden"
            style={{ borderColor: isOpen ? "var(--him-green-700)" : "var(--him-border)" }}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="w-100 p-4 text-start bg-white border-0 d-flex align-items-center justify-content-between gap-3"
              aria-expanded={isOpen}
            >
              <span className="fw-semibold" style={{ color: "var(--him-text-primary)" }}>
                {item.question}
              </span>
              <ChevronDown
                size={18}
                style={{
                  color: "var(--him-green-700)",
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                  flexShrink: 0,
                }}
              />
            </button>
            {isOpen && (
              <div
                className="px-4 pb-4 pt-1 small"
                style={{ color: "var(--him-text-muted)", lineHeight: 1.7 }}
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
