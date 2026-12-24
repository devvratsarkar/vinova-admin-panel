import React, { useState } from "react";
import { Button, Modal, Form } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { closeModal } from "../../../redux/slices/allModalSlice";
import { RxCross2 } from "react-icons/rx";
import { BsCopy } from "react-icons/bs";
import moment from "moment";
import toast from "react-hot-toast";
import Loader from "../../../layouts/layoutcomponents/loader";
import { useUpdateCouponRequestMutation } from "../../../redux/features/affiliateAPIEndPoint";
import "../AffiliateModal.css";

const STATUS_LABEL = { Pending: "Pending", Active: "Active", Expired: "Inactive", Cancel: "Cancelled" };
const STATUS_TONE = { Pending: "warning", Active: "success", Expired: "neutral", Cancel: "danger" };

export default function CouponDetails() {
    const dispatch = useDispatch();
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const [updateCouponRequest, { isLoading }] = useUpdateCouponRequestMutation();

    const [status, setStatus] = useState(data?.status || "Active");
    const [reason, setReason] = useState("");
    const [copied, setCopied] = useState(false);

    const needsReason = status === "Cancel" || status === "Expired";

    const handleStatusChange = (e) => {
        const newStatus = e.target.value;
        setStatus(newStatus);
        if (newStatus === "Active" || newStatus === "Pending") setReason("");
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(data?.coupon_code || "");
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy text", err);
        }
    };

    const handleUpdate = async () => {
        try {
            const payload = { status };
            if (needsReason) payload.reason = reason;

            const res = await updateCouponRequest({ id: data?._id, values: payload });
            if (res?.data?.http_status_code === 200) {
                toast.success(res?.data?.message);
                dispatch(closeModal());
            } else {
                toast.error(res?.data?.message || res?.error?.data?.message || "Failed to update coupon");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to update coupon");
        }
    };

    const expiry = data?.expiry_date ? moment(data.expiry_date) : null;
    const expired = expiry?.isValid() && expiry.isBefore(moment());
    const fields = [
        { label: "Give %", value: `${data?.give_percent ?? 0}%` },
        { label: "Take %", value: `${data?.take_percent ?? 0}%` },
        { label: "Expiry date", value: expiry?.isValid() ? `${expiry.format("DD MMM YYYY")}${expired ? " (expired)" : ""}` : "N/A" },
        { label: "Created on", value: data?.createdAt ? moment(data.createdAt).format("DD MMM YYYY, hh:mm A") : "N/A" },
        { label: "Created by", value: data?.user_id?.name || "N/A" },
        data?.user_id?.phone_number && { label: "Phone", value: data.user_id.phone_number },
        data?.user_id?.email && { label: "Email", value: data.user_id.email },
    ].filter(Boolean);

    return (
        <>
            {isLoading && <Loader />}
            <Modal show={isOpen} onHide={() => dispatch(closeModal())} centered size="lg" className="am">
                <div className="am-head">
                    <div>
                        <h4>Coupon Request</h4>
                        <small>{data?.user_id?.name ? `Requested by ${data.user_id.name}` : "Affiliate coupon"}</small>
                    </div>
                    <button type="button" className="am-close" aria-label="Close" onClick={() => dispatch(closeModal())}><RxCross2 /></button>
                </div>

                <div className="am-body">
                    <div className="am-hero">
                        <div>
                            <div className="am-hero-label">Coupon code</div>
                            <div className="d-flex align-items-center gap-2 mt-1">
                                <span className="am-code">{data?.coupon_code || "N/A"}</span>
                                {data?.coupon_code && <button type="button" className="am-copy" title="Copy code" onClick={handleCopy}><BsCopy /></button>}
                                {copied && <span className="am-copied">Copied</span>}
                            </div>
                        </div>
                        <span className={`am-badge am-badge--${STATUS_TONE[data?.status] || "neutral"}`}>{STATUS_LABEL[data?.status] || data?.status || "Pending"}</span>
                    </div>

                    <section className="am-section">
                        <h5>Coupon information</h5>
                        <dl className="am-grid mb-0">
                            {fields.map((field) => (
                                <div className="am-field" key={field.label}>
                                    <dt>{field.label}</dt>
                                    <dd>{field.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <section className="am-section mb-0">
                        <h5>Update status</h5>
                        <Form.Select value={status} onChange={handleStatusChange} aria-label="Status">
                            <option value="Pending">Pending</option>
                            <option value="Active">Active</option>
                            <option value="Expired">Inactive</option>
                            <option value="Cancel">Cancelled</option>
                        </Form.Select>
                        {needsReason && (
                            <Form.Control
                                as="textarea"
                                rows={2}
                                className="mt-2"
                                placeholder={`Reason for ${STATUS_LABEL[status].toLowerCase()} (required)`}
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                            />
                        )}
                    </section>
                </div>

                <div className="am-foot">
                    <Button variant="light" onClick={() => dispatch(closeModal())}>Close</Button>
                    {status !== "Pending" && (
                        <Button variant="primary" onClick={handleUpdate} disabled={needsReason && !reason.trim()}>
                            Update status
                        </Button>
                    )}
                </div>
            </Modal>
        </>
    );
}
