import moment from "moment";

// Two-line date: "24 Dec 2026" over a muted "02:02 PM" so the column stays narrow
export function DateTimeCell({ value }) {
  if (!value) return null;
  const date = moment(value);
  if (!date.isValid()) return <span>{String(value)}</span>;
  return (
    <div className="cell-stack">
      <span className="cell-stack-main">{date.format("DD MMM YYYY")}</span>
      <span className="cell-stack-sub">{date.format("hh:mm A")}</span>
    </div>
  );
}

const PAYMENT_TONES = {
  paid: { bg: "#e6f6ec", fg: "#1a7f45", dot: "#22a45d", label: "Paid" },
  unpaid: { bg: "#fdeaea", fg: "#b42318", dot: "#e5484d", label: "Unpaid" },
  pending: { bg: "#fff4e0", fg: "#a15c07", dot: "#f5a524", label: "Failed" },
  refunded: { bg: "#eaf0ff", fg: "#2f4bb8", dot: "#4c6fff", label: "Refunded" },
};

// Small status pill, used under the amount so one column carries both
export function PaymentPill({ status }) {
  if (!status) return null;
  const tone = PAYMENT_TONES[String(status).toLowerCase()] || { bg: "#eef1f6", fg: "#475467", dot: "#98a2b3", label: status };
  return (
    <span className="cell-pill" style={{ background: tone.bg, color: tone.fg }}>
      <i style={{ background: tone.dot }} />
      {tone.label}
    </span>
  );
}

// Amount with the payment pill underneath
export function AmountCell({ amount, currency, paymentStatus }) {
  return (
    <div className="cell-stack">
      <span className="cell-stack-main fw-semibold">{`${currency ?? ""}${amount ?? ""}`}</span>
      <PaymentPill status={paymentStatus} />
    </div>
  );
}
