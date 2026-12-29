// Coupon expiry: the form field (datetime-local) works in the admin's local time, the server stores a real (UTC) instant.

const pad = (n) => String(n).padStart(2, "0");

// stored instant -> "YYYY-MM-DDTHH:mm" in local time (value of a datetime-local field)
export const toLocalInput = (value) => {
  const d = value ? new Date(value) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// "YYYY-MM-DDTHH:mm" typed in local time -> ISO instant (with the time zone), unchanged when empty / not a date
export const fromLocalInput = (value) => {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString() : value;
};
