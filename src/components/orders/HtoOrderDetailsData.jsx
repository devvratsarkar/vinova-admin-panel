import React from "react";
import { MdShoppingCart } from "react-icons/md";
import moment from "moment";
import "./OrderDetails.css";
import TooltipComponent from "../../commondata/TooltipComponent";
import { statusInfo, paymentTone } from "./OrderDetailsData";
import { isPrescriptionPending, PrescriptionDetailCard, PrescriptionLaterChip, PrescriptionPendingBanner } from "./PrescriptionLaterStatus";

export default function HtoOrderDetailsData({ singleOrder }) {
  const currencySymbol = singleOrder?.currency || "";
  const exchange_rate = singleOrder?.exchange_rate || 1;
  const items = Array.isArray(singleOrder?.orderItems) ? singleOrder.orderItems : [];

  const subTotal = items.reduce((acc, item) => acc + (item?.total || 0), 0) * exchange_rate;
  const shipping_amount = singleOrder?.shipping_amount ?? 0;
  const tax_amount = singleOrder?.tax_amount || 0;
  const total_amount_paid = singleOrder?.total_amount || 0;
  const taxPercent = total_amount_paid > 0 ? ((tax_amount / total_amount_paid) * 100).toFixed(1) : 0;
  const totalProductsInCart = singleOrder?.item_count ?? items.length;
  const pendingPrescriptionCount = items.filter((item) => isPrescriptionPending(item)).length;
  const depositedPayment = (items.length ? Math.max(...items.map((item) => item?.total ?? 0)) : 0) * exchange_rate;

  const formatAmount = (value) =>
    (Number(value) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (value) => `${currencySymbol} ${formatAmount(value)}`;

  const extraLines = (item) => {
    const lines = [];
    const price = (value, free) => (free || !value ? "Free" : `${currencySymbol}${value * exchange_rate}`);
    if (item?.lens?.name) lines.push({ label: item.lens.name, price: price(item.lens_price, item?.lens?.isFreeForAll) });
    if (item?.filter?.name) {
      const base = item?.filter?.isFree ? 0 : (item?.filter_price || 0);
      const color = item?.color?.price || 0;
      lines.push({ label: item?.color?.name ? `${item.filter.name} · ${item.color.name}` : item.filter.name, price: price(base + color, false) });
    }
    if (item?.lensSize?.name) lines.push({ label: item.lensSize.name, price: price(item.lens_thickness_price, item?.lensSize?.isFree) });
    return lines;
  };

  const status = statusInfo(singleOrder?.status);
  const placedAt = singleOrder?.createdAt ? moment(singleOrder.createdAt) : null;

  return (
    <>
      {/* SUMMARY */}
      <div className="od-card od-hero">
        <div className="od-hero-main">
          <h2><MdShoppingCart className="me-2" />HTO Order #{singleOrder?.order_number || singleOrder?.id || "N/A"}</h2>
          <div className="od-hero-sub">
            {placedAt?.isValid() && <span>Placed on {placedAt.format("DD MMM YYYY, hh:mm A")}</span>}
            {singleOrder?.payment_method && <span>Paid via {singleOrder.payment_method}</span>}
          </div>
          <div className="od-hero-badges">
            <span className={`od-badge od-badge--${status.tone}`}>{status.label}</span>
            <span className={`od-badge od-badge--${paymentTone(singleOrder?.payment_status)}`}>
              {singleOrder?.payment_status === "Pending" ? "Payment Failed" : `Payment ${singleOrder?.payment_status || "N/A"}`}
            </span>
          </div>
        </div>
        <div className="od-hero-stats">
          <div className="od-stat"><small>Items</small><strong>{totalProductsInCart}</strong></div>
          <div className="od-stat"><small>Total Paid</small><strong>{money(total_amount_paid)}</strong></div>
        </div>
      </div>

      {pendingPrescriptionCount > 0 && <PrescriptionPendingBanner count={pendingPrescriptionCount} />}

      {/* ITEMS */}
      <div className="od-card">
        <div className="od-card-head"><h3>Items <span className="od-count">{items.length}</span></h3></div>
        {items.length === 0 && <div className="od-card-body text-muted">No items found.</div>}
        {items.map((item, index) => {
          const unit = (item?.variant?.selling_price || 0) * exchange_rate;
          const lineTotal = (item?.total || 0) * exchange_rate;
          const extras = extraLines(item);
          const image = item?.variant?.image?.[0] || item?.product?.featured_image;
          return (
            <div className="od-item" key={item?._id || item?.id || index} style={{ flexWrap: "wrap" }}>
              <div className="od-item-img">{image && <img src={image} alt={item?.product?.name} />}</div>
              <div className="od-item-info">
                <div className="od-item-name">{item?.product?.name || "N/A"}</div>
                <div className="od-item-meta">Qty {item?.quantity || 1} × {currencySymbol}{unit.toFixed(2)}</div>
                {isPrescriptionPending(item) && <div className="mt-2"><PrescriptionLaterChip /></div>}
                {extras.length > 0 && (
                  <ul className="od-extras">
                    {extras.map((line) => <li key={line.label}><b>{line.label}</b> · {line.price}</li>)}
                  </ul>
                )}
              </div>
              <div className="od-item-price">
                <strong>{currencySymbol}{lineTotal.toFixed(2)}</strong>
                <small>Line total</small>
              </div>
              {item?.prescription?.file && (
                <div className="od-rx" style={{ flexBasis: "100%" }}>
                  <PrescriptionDetailCard later={isPrescriptionPending(item)}>
                    <div className="prescription-file-thumb">
                      <img src={item.prescription.file} alt="Prescription" />
                      <a href={item.prescription.file} target="_blank" rel="noreferrer">
                        <i className="bi bi-eye fs-6 text-primary"></i>
                      </a>
                    </div>
                  </PrescriptionDetailCard>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* BILLING SUMMARY */}
      <div className="od-card">
        <div className="od-card-head"><h3>Billing Summary</h3></div>
        <div className="od-totals">
          <div className="od-total-row"><span>Total items (MRP)</span><span className="text-decoration-line-through">{money(subTotal)}</span></div>
          <div className="od-total-row">
            <span className="d-flex align-items-center gap-1">
              Deposited payment (MRP)
              <TooltipComponent content="The payment amount is calculated based on the highest price of the item." position="right" />
            </span>
            <span>{money(depositedPayment)}</span>
          </div>
          <div className="od-total-row"><span>Shipping</span><span>+ {money(shipping_amount)}</span></div>
          <div className="od-total-row"><span>Tax <span className="text-muted">({taxPercent}%)</span></span><span>+ {money(tax_amount)}</span></div>
          <div className="od-total-row grand"><span>Total Amount Paid</span><span>{money(total_amount_paid)}</span></div>
          <div className="od-total-row"><span>Payment mode</span><span>{singleOrder?.payment_method || "N/A"}</span></div>
        </div>
      </div>
    </>
  );
}
