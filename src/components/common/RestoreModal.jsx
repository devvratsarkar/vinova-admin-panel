import React from "react";
import { Button, Modal, Spinner } from "react-bootstrap";
import "./RestoreModal.css";

/**
 * The confirmation popup for restoring a record from the trash. Every Restore* modal of the panel uses it, so they all look
 * and behave the same: a clear icon + question, the Cancel / Restore buttons, and a spinner on Restore while the request runs
 * (the buttons are locked then, so the request cannot be sent twice).
 */
export default function RestoreModal({
  show,
  onCancel,
  onConfirm,
  loading = false,
  title = "Restore this item?",
  message = "It will be taken out of the trash and shown in the list again.",
}) {
  return (
    <Modal show={show} onHide={loading ? undefined : onCancel} centered backdrop="static" dialogClassName="restore-modal" contentClassName="restore-modal__content">
      <div className="restore-modal__body">
        <div className="restore-modal__icon" aria-hidden="true">
          <i className="fe fe-refresh-ccw"></i>
        </div>
        <h4 className="restore-modal__title">{title}</h4>
        <p className="restore-modal__text">{message}</p>
      </div>
      <div className="restore-modal__actions">
        <Button type="button" variant="" className="restore-modal__cancel" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="button" variant="" className="restore-modal__confirm" onClick={onConfirm} disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" /> : <i className="fe fe-refresh-ccw"></i>}
          {loading ? "Restoring..." : "Restore"}
        </Button>
      </div>
    </Modal>
  );
}
