import React from "react";
import { Button, Modal } from "react-bootstrap";
import { RxCross2 } from "react-icons/rx";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { closeModal } from "../../../redux/slices/allModalSlice";
import "../../orders/OrderDetails.css";
import "../../affiliate/AffiliateModal.css";
import "../../inventory-with-variant/inventory.css";

const show = (value) => (value === undefined || value === null || value === "" ? "—" : value);

export default function ViewCustomer() {
  const dispatch = useDispatch();
  const { isOpen, data } = useSelector((state) => state.allCommonModal);
  const close = () => dispatch(closeModal());

  const name = data?.name || data?.username || data?.email || data?.phone_number || "Customer";
  const initial = String(name).trim().charAt(0).toUpperCase() || "C";
  const pill = (on, yes, no) => (
    <span className={`inv-pill ${on ? "ok" : "bad"} ms-0`} style={{ whiteSpace: "nowrap" }}>{on ? yes : no}</span>
  );

  return (
    <Modal show={isOpen} onHide={close} centered size="lg" className="am">
      <div className="am-head">
        <div>
          <h4>Customer Details</h4>
          <small>{data?.createdAt ? `Member since ${moment(data.createdAt).format("DD MMM YYYY, hh:mm A")}` : ""}</small>
        </div>
        <button type="button" className="am-close" aria-label="Close" onClick={close}><RxCross2 /></button>
      </div>

      <div className="am-body od">
        {data && (
          <>
            <section className="od-card">
              <div className="od-item" style={{ alignItems: "center" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#eceffd", color: "#2f3a8f", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 22, flexShrink: 0 }}>{initial}</div>
                <div className="od-item-info">
                  <div className="od-item-name">{name}</div>
                  <div className="od-item-meta">{data.email || data.phone_number || "No contact details"}</div>
                </div>
                {pill(data.status, "Active", "Inactive")}
              </div>
            </section>

            <div className="row g-3">
              <div className="col-md-6">
                <section className="od-card mb-0 h-100">
                  <div className="od-card-head"><h3>Contact</h3></div>
                  <div className="od-card-body">
                    <dl className="od-facts">
                      <div><dt>Name</dt><dd>{show(data.name)}</dd></div>
                      <div><dt>Username</dt><dd>{show(data.username)}</dd></div>
                      <div><dt>Email</dt><dd>{show(data.email)}</dd></div>
                      <div><dt>Phone</dt><dd>{show(data.phone_number)}</dd></div>
                    </dl>
                  </div>
                </section>
              </div>
              <div className="col-md-6">
                <section className="od-card mb-0 h-100">
                  <div className="od-card-head"><h3>Account</h3></div>
                  <div className="od-card-body">
                    <dl className="od-facts">
                      <div><dt>Role</dt><dd>{show(data.role?.name)}</dd></div>
                      <div><dt>Verified</dt><dd>{pill(data.is_verified, "Verified", "Not verified")}</dd></div>
                      <div><dt>Vendor</dt><dd>{pill(data.is_vendor, "Yes", "No")}</dd></div>
                      <div><dt>Vendor verification</dt><dd>{pill(data.vendor_verification, "Verified", "Not verified")}</dd></div>
                    </dl>
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="am-foot">
        <Button variant="light" onClick={close}>Close</Button>
      </div>
    </Modal>
  );
}
