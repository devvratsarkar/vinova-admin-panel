import toast from "react-hot-toast";

// First error message of a Formik `errors` object (nested objects / lists included)
const firstMessage = (errors) => {
  for (const value of Object.values(errors || {})) {
    if (typeof value === "string") return value;
    if (value && typeof value === "object") {
      const inner = firstMessage(value);
      if (inner) return inner;
    }
  }
  return "";
};

// A submit that is stopped by validation must not look like "nothing happened" (the error can be far above the button):
// show the first message and scroll to its field.
export const showFormErrors = (errors) => {
  const names = Object.keys(errors || {});
  if (!names.length) return;
  const message = firstMessage(errors);
  toast.error(message ? `${message}${names.length > 1 ? ` (+${names.length - 1} more)` : ""}` : "Please complete the required fields");
  // wait one tick: the messages under the fields appear once Formik has marked the fields as touched
  setTimeout(() => {
    const field = names.map((name) => document.getElementsByName(name)[0]).find(Boolean)
      || document.querySelector(".error, .bf-form-error, .inv-error, .text-danger.text-sm");
    if (field) {
      field.scrollIntoView({ behavior: "smooth", block: "center" });
      field.focus?.({ preventScroll: true });
    }
  }, 60);
};

// onSubmit for <Form>: runs Formik's submit and reports the validation errors (if any)
export const submitWithErrors = (handleSubmit, validateForm) => (event) => {
  event?.preventDefault?.();
  handleSubmit(event);
  validateForm().then(showFormErrors);
};
