import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { closeModal } from "../redux/slices/allModalSlice";
import "./ImagePreview.css";

const STEPS = [1, 1.5, 2, 3];

// `data` is the image URL (a string). { src, title } is accepted too.
export default function ImagePreview() {
  const dispatch = useDispatch();
  const { isOpen, data } = useSelector((state) => state.allCommonModal);
  const src = typeof data === "string" ? data : data?.src || data?.url || "";
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const [size, setSize] = useState(null);

  useEffect(() => {
    setStep(0);
    setFailed(false);
    setSize(null);
  }, [src]);

  const name = useMemo(() => {
    if (typeof data === "object" && data?.title) return data.title;
    try {
      const last = decodeURIComponent(new URL(src, window.location.href).pathname.split("/").pop() || "");
      return last || "Image";
    } catch {
      return "Image";
    }
  }, [src, data]);

  const close = () => dispatch(closeModal());
  const zoom = STEPS[step];
  const canIn = step < STEPS.length - 1;
  const canOut = step > 0;

  return (
    <Modal show={isOpen} onHide={close} centered size="xl" className="ip am" contentClassName="ip-content">
      <div className="ip-bar">
        <div className="ip-title">
          <strong title={name}>{name}</strong>
          <small>{size ? `${size.w} × ${size.h} px` : "Preview"}</small>
        </div>
        <div className="ip-tools">
          <button type="button" className="ip-btn" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={!canOut || failed} title="Zoom out">
            <i className="fe fe-zoom-out"></i>
          </button>
          <span className="ip-zoom">{Math.round(zoom * 100)}%</span>
          <button type="button" className="ip-btn" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))} disabled={!canIn || failed} title="Zoom in">
            <i className="fe fe-zoom-in"></i>
          </button>
          <span className="ip-sep" />
          <a className="ip-btn" href={src} target="_blank" rel="noreferrer" title="Open in new tab" aria-disabled={!src}>
            <i className="fe fe-external-link"></i>
          </a>
          <a className="ip-btn" href={src} download={name} title="Download" aria-disabled={!src}>
            <i className="fe fe-download"></i>
          </a>
          <span className="ip-sep" />
          <button type="button" className="ip-btn" onClick={close} title="Close (Esc)">
            <i className="fe fe-x"></i>
          </button>
        </div>
      </div>

      <div className={`ip-stage ${zoom > 1 ? "is-zoomed" : ""}`}>
        {src && !failed ? (
          <img
            src={src}
            alt={name}
            style={zoom > 1 ? { width: `${zoom * 100}%`, height: "auto" } : undefined}
            onClick={() => setStep((s) => (s === 0 ? 1 : 0))}
            onLoad={(e) => setSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="ip-empty">
            <i className="fe fe-image"></i>
            {src ? "This image could not be loaded." : "No image to preview."}
          </div>
        )}
      </div>
      <div className="ip-hint">Click the image to zoom · Esc to close</div>
    </Modal>
  );
}
