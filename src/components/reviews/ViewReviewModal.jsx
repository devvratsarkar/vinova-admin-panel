import React from "react";
import { Button, Modal } from "react-bootstrap";
import { RxCross2 } from "react-icons/rx";
import Rating from "@mui/material/Rating";
import { useDispatch, useSelector } from "react-redux";
import { closeModal } from "../../redux/slices/allModalSlice";
import { formatDate } from "../common/ListFilters";
import productImage from "../../assets/images/dashboard/inventory.png";
import "../orders/OrderDetails.css";
import "../affiliate/AffiliateModal.css";
import "../inventory-with-variant/inventory.css";

function customerName(row) {
  return row?.user_id?.name || row?.customer_name || (row?.guest_user ? "Guest" : "N/A");
}

function statusClass(status) {
  const s = (status ?? "").toString().toLowerCase();
  if (s === "approved" || s === "success") return "ok";
  if (s === "rejected") return "bad";
  if (s === "pending") return "warn";
  return "";
}

export default function ViewReviewModal() {
  const dispatch = useDispatch();
  const { isOpen, data } = useSelector((state) => state.allCommonModal);
  const close = () => dispatch(closeModal());
  const product = data?.product_id;
  const rating = Number(data?.star_rating) || 0;

  return (
    <Modal show={isOpen} onHide={close} centered className="am">
      <div className="am-head">
        <div>
          <h4>Review Details</h4>
          <small>{data?.createdAt ? formatDate(data.createdAt) : ""}</small>
        </div>
        <button type="button" className="am-close" aria-label="Close" onClick={close}><RxCross2 /></button>
      </div>

      <div className="am-body od">
        {data && (
          <>
            <section className="od-card">
              <div className="od-item">
                <div className="od-item-img">
                  <img src={product?.featured_image || productImage} alt={product?.name || "Product"} onError={(e) => { e.currentTarget.src = productImage; }} />
                </div>
                <div className="od-item-info">
                  <div className="od-item-name">{product?.name || "N/A"}</div>
                  <div className="od-item-meta">{data?.type || "—"}</div>
                </div>
                <span className={`inv-pill ${statusClass(data?.status)} ms-0 text-capitalize`} style={{ alignSelf: "center", height: "fit-content", whiteSpace: "nowrap", padding: "4px 12px", marginLeft: "auto" }}>{data?.status || "N/A"}</span>
              </div>
            </section>

            <section className="od-card">
              <div className="od-card-body">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                  <div className="d-flex align-items-center gap-2">
                    <Rating name="read-only" value={rating} readOnly />
                    <strong>{rating}/5</strong>
                  </div>
                  <div className="text-muted small">by <b className="text-dark">{customerName(data)}</b></div>
                </div>
                <p className="mb-0" style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, color: "#34406b" }}>{data?.text || "No review text."}</p>
              </div>
            </section>
          </>
        )}
      </div>

      <div className="am-foot">
        <Button variant="light" onClick={close}>Close</Button>
      </div>
    </Modal>
  );
}
