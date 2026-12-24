import React from 'react';
import { Button } from 'react-bootstrap';
import { MdShoppingCart } from "react-icons/md";
import moment from 'moment';
import './OrderDetails.css';
import { useGetAllOrdersQuery, useGetSingleOrderQuery, useMarkAsPaidMutation } from '../../redux/features/ordersAPIEndPoint';
import { useParams } from 'react-router-dom';
import Loader from '../../layouts/layoutcomponents/loader';
import { isPrescriptionPending, PrescriptionDetailCard, PrescriptionLaterChip, PrescriptionPendingBanner } from './PrescriptionLaterStatus';

export const ORDER_STATUS = {
    pending: { label: "Order Placed", tone: "info" },
    accepted: { label: "Order Accepted", tone: "info" },
    processed: { label: "Order Processed", tone: "info" },
    packed: { label: "Order Packed", tone: "info" },
    dispatched: { label: "Order Dispatched", tone: "warning" },
    delivered: { label: "Order Delivered", tone: "success" },
    rejected: { label: "Rejected", tone: "danger" },
    hold: { label: "On Hold", tone: "warning" },
    cancelled: { label: "Cancelled", tone: "danger" },
};

export const paymentTone = (status) => {
    const value = String(status || "").toLowerCase();
    if (value === "paid" || value === "success") return "success";
    if (value === "unpaid") return "warning";
    if (value === "pending" || value === "failed") return "danger";
    return "neutral";
};

export const statusInfo = (status) => ORDER_STATUS[String(status || "").toLowerCase()] || { label: status || "—", tone: "neutral" };

function ManualPrescription({ manual }) {
    const rx = manual?.prescription;
    const pd = manual?.pupillary_distance;
    return (
        <>
            <div className="od-rx-grid">
                <div className="row-r row-h"><span>Rx</span><span>SPH</span><span>CYL</span><span>AXIS</span></div>
                <div className="row-r"><b>O.D</b><span>{rx?.right_eye_od?.sph ?? "—"}</span><span>{rx?.right_eye_od?.cyl ?? "—"}</span><span>{rx?.right_eye_od?.axis ?? "—"}</span></div>
                <div className="row-r"><b>O.S</b><span>{rx?.left_eye_os?.sph ?? "—"}</span><span>{rx?.left_eye_os?.cyl ?? "—"}</span><span>{rx?.left_eye_os?.axis ?? "—"}</span></div>
            </div>
            <div className="od-rx-extra">
                {rx?.add ? <span><b>ADD</b> {rx.add}</span> : null}
                {pd?.values?.pd_value_1 ? <span><b>PD 1</b> {pd.values.pd_value_1}</span> : null}
                {pd?.number_of_values === "2" && pd?.values?.pd_value_2 ? <span><b>PD 2</b> {pd.values.pd_value_2}</span> : null}
            </div>
        </>
    );
}

export default function OrderDetailsData({ singleOrder, showOrderEdit }) {
    const [markAsPaid, { isLoading }] = useMarkAsPaidMutation();
    const { id } = useParams();
    const { refetch } = useGetSingleOrderQuery(id);
    const { refetch: reFetchAll } = useGetAllOrdersQuery()

    const currencySymbol = singleOrder?.currency;
    const exchange_rate = singleOrder?.exchange_rate || 1;
    const items = Array.isArray(singleOrder?.orderItems) ? singleOrder.orderItems : [];

    const subTotal = items.reduce((acc, item) => acc + (item?.total || 0), 0) * exchange_rate;
    const shipping_amount = singleOrder?.shipping_amount ?? 0;
    const tax_amount = singleOrder?.tax_amount || 0;
    const coupon_discount = singleOrder?.coupon_discount ?? 0;
    const total_amount_paid = singleOrder?.total_amount || 0;
    const couponDiscountPercent = subTotal > 0 ? ((coupon_discount / subTotal) * 100).toFixed(2) : 0;
    const taxPercent = subTotal > 0 ? ((tax_amount / subTotal) * 100).toFixed(2) : 0;
    const pendingPrescriptionCount = items.filter((item) => isPrescriptionPending(item)).length;

    const money = (value) => `${currencySymbol ?? ""} ${value}`;

    // itemised extras (lens, coating + colour, thickness) shown as chips under each product
    const extraLines = (item) => {
        const lines = [];
        const price = (value, free) => (free || !value ? "Free" : `${currencySymbol}${value * exchange_rate}`);
        if (item?.lens?.name) lines.push({ label: item.lens.name, price: price(item.lens_price, item?.lens?.isFreeForAll) });
        if (item?.filter?.name) {
            const base = item?.filter?.isFree ? 0 : (item?.filter_price || 0);
            const color = item?.color?.price || 0;
            const label = item?.color?.name ? `${item.filter.name} · ${item.color.name}` : item.filter.name;
            lines.push({ label, price: price(base + color, false) });
        }
        if (item?.lensSize?.name) lines.push({ label: item.lensSize.name, price: price(item.lens_thickness_price, item?.lensSize?.isFree) });
        return lines;
    };

    const handleMarkAsPayment = async () => {
        try {
            const res = await markAsPaid({ orderId: singleOrder?._id });
            if (res?.data?.http_status_code === 200) {
                reFetchAll();
                refetch();
            }
        } catch (error) {
            console.log(`error during mark as paid - ${error}`);
        }
    }

    const status = statusInfo(singleOrder?.status);
    const placedAt = singleOrder?.createdAt ? moment(singleOrder.createdAt) : null;

    return (
        <>
            {isLoading && <Loader />}

            {/* SUMMARY */}
            <div className="od-card od-hero">
                <div className="od-hero-main">
                    <h2><MdShoppingCart className="me-2" />Order #{singleOrder?.order_number}</h2>
                    <div className="od-hero-sub">
                        {placedAt?.isValid() && <span>Placed on {placedAt.format("DD MMM YYYY, hh:mm A")}</span>}
                        {singleOrder?.transaction_id && <span>Txn: {singleOrder.transaction_id}</span>}
                    </div>
                    <div className="od-hero-badges">
                        <span className={`od-badge od-badge--${status.tone}`}>{status.label}</span>
                        <span className={`od-badge od-badge--${paymentTone(singleOrder?.payment_status)}`}>
                            {singleOrder?.payment_status === "Pending" ? "Payment Failed" : `Payment ${singleOrder?.payment_status ?? "—"}`}
                        </span>
                        {showOrderEdit && singleOrder?.payment_status === 'Unpaid' && (
                            <Button type="button" size="sm" variant="success" className="text-white" onClick={handleMarkAsPayment}>Mark as Paid</Button>
                        )}
                    </div>
                </div>
                <div className="od-hero-stats">
                    <div className="od-stat"><small>Items</small><strong>{items.length}</strong></div>
                    <div className="od-stat"><small>Total</small><strong>{money(total_amount_paid)}</strong></div>
                </div>
            </div>

            {pendingPrescriptionCount > 0 && <PrescriptionPendingBanner count={pendingPrescriptionCount} />}

            {/* ITEMS */}
            <div className="od-card">
                <div className="od-card-head"><h3>Items <span className="od-count">{items.length}</span></h3></div>
                {items.length === 0 && <div className="od-card-body text-muted">No items in this order.</div>}
                {items.map((item, index) => {
                    const unit = (item?.variant?.selling_price || 0) * exchange_rate;
                    const lineTotal = (item?.total || 0) * exchange_rate;
                    const extras = extraLines(item);
                    return (
                        <div className="od-item" key={item?._id || index} style={{ flexWrap: "wrap" }}>
                            <div className="od-item-img">
                                {item?.product?.featured_image && <img src={item.product.featured_image} alt={item?.product?.name} />}
                            </div>
                            <div className="od-item-info">
                                <div className="od-item-name">{item?.product?.name}</div>
                                <div className="od-item-meta">Qty {item?.quantity} × {currencySymbol}{unit.toFixed(2)}</div>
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
                            {item?.prescription && (
                                <div className="od-rx" style={{ flexBasis: "100%" }}>
                                    <PrescriptionDetailCard later={isPrescriptionPending(item)}>
                                        {item.prescription.manual && <ManualPrescription manual={item.prescription.manual} />}
                                        {item.prescription.file && (
                                            <div className="prescription-file-thumb">
                                                <img src={item.prescription.file} alt="Prescription" />
                                                <a href={item.prescription.file} target="_blank" rel="noreferrer">
                                                    <i className="bi bi-eye fs-6 text-primary"></i>
                                                </a>
                                            </div>
                                        )}
                                    </PrescriptionDetailCard>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* PAYMENT SUMMARY */}
            <div className="od-card">
                <div className="od-card-head"><h3>Payment Summary</h3></div>
                <div className="od-totals">
                    <div className="od-total-row"><span>Subtotal</span><span>{money(subTotal.toFixed(2))}</span></div>
                    <div className="od-total-row"><span>Shipping</span><span>+ {money(shipping_amount)}</span></div>
                    <div className="od-total-row discount">
                        <span>
                            Coupon Discount{" "}
                            {singleOrder?.coupon_code ? <span className="text-muted">({singleOrder.coupon_code}, {couponDiscountPercent}%)</span> : null}
                        </span>
                        <span>- {money(coupon_discount)}</span>
                    </div>
                    <div className="od-total-row"><span>Tax <span className="text-muted">({taxPercent}%)</span></span><span>+ {money(tax_amount)}</span></div>
                    <div className="od-total-row grand"><span>Gross Total</span><span>{money(total_amount_paid)}</span></div>
                </div>
            </div>
        </>
    );
}
