import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiEdit2, FiImage, FiMaximize2 } from "react-icons/fi";
import { openModal } from "../../redux/slices/allModalSlice";
import "./DetailView.css";

const isEmpty = (value) => value === undefined || value === null || value === "";

/* Stored rich text is shown as HTML, so strip anything that could run code. */
function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  doc.querySelectorAll("script, style, iframe, object, embed, form, link, meta, base").forEach((node) => node.remove());
  doc.body.querySelectorAll("*").forEach((node) => {
    Array.from(node.attributes).forEach(({ name, value }) => {
      const unsafeUrl = /^(href|src|xlink:href|action|formaction)$/i.test(name) && /^\s*(javascript|vbscript|data:text)/i.test(value);
      if (/^on/i.test(name) || unsafeUrl) node.removeAttribute(name);
    });
  });
  return doc.body.innerHTML;
}

function Value({ children }) {
  return isEmpty(children) ? <span className="dv-empty">—</span> : children;
}

function Facts({ items, className = "" }) {
  return (
    <dl className={`dv-facts ${className}`}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd><Value>{value}</Value></dd>
        </div>
      ))}
    </dl>
  );
}

function Gallery({ images, alt }) {
  const dispatch = useDispatch();
  const [active, setActive] = useState(0);
  const key = images.join("|");

  useEffect(() => setActive(0), [key]);

  const current = images[active] || images[0];

  if (!current) {
    return (
      <div className="dv-card dv-no-image">
        <FiImage size={34} />
        <span>No images</span>
      </div>
    );
  }

  return (
    <div className="dv-card dv-gallery">
      <button
        type="button"
        className="dv-stage"
        onClick={() => dispatch(openModal({ componentName: "ImagePreview", data: current }))}
        aria-label="Enlarge image"
      >
        <img src={current} alt={alt} />
        <span className="dv-zoom"><FiMaximize2 size={16} /></span>
      </button>
      {images.length > 1 && (
        <div className="dv-thumbs">
          {images.map((src, index) => (
            <button
              type="button"
              key={`${src}-${index}`}
              className={index === active ? "is-active" : ""}
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1}`}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Read-only record page: title bar, image gallery, summary card, then detail sections.
 *
 * title, slug        strings
 * badges             [{ label, tone: "success" | "neutral" | "accent" | "warning" | "danger" }]
 * editTo             route of the edit page; pass null when the user may not edit
 * actions            extra buttons for the title bar
 * images             array of URLs. Leave undefined when the record type has no images
 * highlight          { label, value, note } headline figure on the summary card
 * facts              [{ label, value }] main attributes
 * groups             [{ title, items: [{ label, value }], wide, last }]
 * sections           [{ title, content }] any node: tables, lists, custom blocks
 * richText           [{ title, html }] stored HTML
 * compact            flat layout for use inside a modal
 * children           rendered after everything else
 */
export default function DetailView({
  title,
  slug,
  badges = [],
  editTo,
  actions,
  images,
  highlight,
  facts = [],
  groups = [],
  richText = [],
  sections = [],
  compact = false,
  children,
}) {
  const gallery = images ? images.filter(Boolean) : null;
  const hasSummary = Boolean(highlight) || facts.length > 0;
  const renderGroup = (group) => (
    <section key={group.title} className="dv-card dv-section">
      <h3>{group.title}</h3>
      <Facts items={group.items} className={group.wide ? "dv-grid dv-grid--wide" : "dv-grid"} />
    </section>
  );

  return (
    <div className={compact ? "dv dv--compact" : "dv"}>
      <header className="dv-card dv-head">
        <div className="dv-head-text">
          <h2><Value>{title}</Value></h2>
          <div className="dv-meta">
            {slug && <code>{slug}</code>}
            {badges.map(({ label, tone = "neutral" }) => (
              <span key={label} className={`dv-badge dv-badge--${tone}`}>{label}</span>
            ))}
          </div>
        </div>
        {(actions || editTo) && (
          <div className="dv-actions">
            {actions}
            {editTo && (
              <Link to={editTo} className="dv-edit">
                <FiEdit2 size={15} /> Edit
              </Link>
            )}
          </div>
        )}
      </header>

      {(gallery || hasSummary) && (
        <div className={gallery && hasSummary ? "dv-top" : "dv-top dv-top--single"}>
          {gallery && <Gallery images={gallery} alt={typeof title === "string" ? title : ""} />}
          {hasSummary && (
            <aside className="dv-card dv-summary">
              {highlight && (
                <div className="dv-highlight">
                  <span>{highlight.label}</span>
                  <strong><Value>{highlight.value}</Value></strong>
                  {highlight.note && <small>{highlight.note}</small>}
                </div>
              )}
              <Facts items={facts} />
            </aside>
          )}
        </div>
      )}

      {groups.filter((group) => !group.last).map(renderGroup)}

      {sections.map((section) => (
        <section key={section.title} className="dv-card dv-section">
          <h3>{section.title}</h3>
          {section.content}
        </section>
      ))}

      {richText.map((block) => (
        <section key={block.title} className="dv-card dv-section">
          <h3>{block.title}</h3>
          {block.html && block.html !== "<p><br></p>" ? (
            <div className="dv-rich" dangerouslySetInnerHTML={{ __html: cleanHtml(block.html) }} />
          ) : (
            <span className="dv-empty">Not added</span>
          )}
        </section>
      ))}

      {groups.filter((group) => group.last).map(renderGroup)}
      {children}
    </div>
  );
}
