import React, { useState } from "react";
import { Button, Modal, Form } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { closeModal } from "../../../redux/slices/allModalSlice";
import { RxCross2 } from "react-icons/rx";
import { BsCopy } from "react-icons/bs";
import moment from "moment";
import { useUpdateWithdrawalRequestMutation } from "../../../redux/features/affiliateAPIEndPoint";
import Loader from "../../../layouts/layoutcomponents/loader";
import toast from "react-hot-toast";
import "../AffiliateModal.css";

const STATUS_TONE = { Completed: "success", Pending: "warning", Rejected: "danger", Cancelled: "neutral" };

export default function TransectionDetails() {
    const dispatch = useDispatch();
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const [updateWithdrawalRequest, { isLoading }] = useUpdateWithdrawalRequestMutation()
    const [copied, setCopied] = useState(null);
    const [status, setStatus] = useState(data?.status || "Completed");
    const [reason, setReason] = useState("");

    const handleCopy = async (text, type) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(type);
            setTimeout(() => setCopied(null), 2000);
        } catch (err) {
            console.error("Failed to copy text", err);
        }
    };

    const needsReason = status === "Rejected" || status === "Cancelled";

    const handleStatusChange = (e) => {
        setStatus(e.target.value);
        if (e.target.value === "Completed") setReason("");
    };

    const handleUpdate = async () => {
        const payload = { status };
        if (needsReason) payload.reason = reason;
        try {
            const res = await updateWithdrawalRequest({ id: data?.id, values: payload });
            if (res?.data?.http_status_code === 200) {
                toast.success(res?.data?.message);
                dispatch(closeModal());
            } else {
                toast.error(res?.data?.message || res?.error?.data?.message || "Failed to update");
            }
        } catch (error) {
            toast.error("Failed to update");
        }
    };

    const accountValue = data?.bank?.account_number || data?.paypal?.paypal_email;
    const fields = [
        data?.user?.phone_number && { label: "Phone", value: data.user.phone_number },
        data?.user?.email && { label: "Email", value: data.user.email },
        { label: "Bank Name", value: data?.bank?.bank_name || "Paypal" },
        { label: "Account Holder", value: data?.bank?.holder_name || data?.paypal?.paypal_account_name || "N/A" },
        { label: data?.bank ? "Shaba Number" : "Paypal Email", value: accountValue || "N/A", copy: accountValue, copyKey: "account" },
        data?.bank && { label: "Bank Account Number", value: data?.bank?.swift || "N/A" },
    ].filter(Boolean);

    return (
        <>
            {isLoading && <Loader />}
            <Modal show={isOpen} onHide={() => dispatch(closeModal())} centered size="lg" className="am">
                <div className="am-head">
                    <div>
                        <h4>Withdrawal Request</h4>
                        <small>{data?.createdAt ? moment(data.createdAt).format("DD MMM YYYY, hh:mm A") : ""}</small>
                    </div>
                    <button type="button" className="am-close" aria-label="Close" onClick={() => dispatch(closeModal())}><RxCross2 /></button>
                </div>

                <div className="am-body">
                    <div className="am-hero">
                        <div>
                            <div className="am-hero-label">Amount requested</div>
                            <div className="am-amount">{data?.currency_symbol}{data?.amount}</div>
                            <div className="am-sub">
                                <span>Trans ID: {data?.reference_id || "N/A"}</span>
                                {data?.reference_id && (
                                    <>
                                        <button type="button" className="am-copy" title="Copy" onClick={() => handleCopy(data.reference_id, "reference")}><BsCopy /></button>
                                        {copied === "reference" && <span className="am-copied">Copied</span>}
                                    </>
                                )}
                            </div>
                        </div>
                        <span className={`am-badge am-badge--${STATUS_TONE[data?.status] || "neutral"}`}>{data?.status || "Pending"}</span>
                    </div>

                    <section className="am-section">
                        <h5>Payout details</h5>
                        <dl className="am-grid mb-0">
                            {fields.map((field) => (
                                <div className="am-field" key={field.label}>
                                    <dt>{field.label}</dt>
                                    <dd>
                                        {field.value}
                                        {field.copy && (
                                            <>
                                                <button type="button" className="am-copy" title="Copy" onClick={() => handleCopy(field.copy, field.copyKey)}><BsCopy /></button>
                                                {copied === field.copyKey && <span className="am-copied">Copied</span>}
                                            </>
                                        )}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <section className="am-section mb-0">
                        <h5>Update status</h5>
                        <Form.Select value={status} onChange={handleStatusChange} aria-label="Status">
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Cancelled">Cancelled</option>
                        </Form.Select>
                        {needsReason && (
                            <Form.Control
                                as="textarea"
                                rows={2}
                                className="mt-2"
                                placeholder={`Reason for ${status.toLowerCase()} (required)`}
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
