import toast from "react-hot-toast";

/**
 * Global guard for every <input type="file"> in the admin panel (mirrors the backend upload whitelist).
 * It runs in the capture phase of the `change` event, before React's onChange: a refused file is cleared from the
 * input, the form never sees it and the user gets a toast. The server still re-checks everything.
 *
 *  - the file must match the input's `accept` list (".jpg", "image/*", "video/*", "image/png", ".pdf" ...)
 *  - html / js / php / executables / scripts are never accepted, also hidden behind a second extension (shell.php.jpg)
 *  - one file may not be larger than 50 MB
 */
const MAX_BYTES = 50 * 1024 * 1024;

const GROUPS = {
  "image/*": ["jpg", "jpeg", "png", "webp", "gif"],
  "video/*": ["mp4", "m4v", "mov", "webm"],
};
const MIME_TO_EXT = {
  "image/jpeg": ["jpg", "jpeg"], "image/jpg": ["jpg", "jpeg"], "image/png": ["png"], "image/webp": ["webp"], "image/gif": ["gif"],
  "image/svg+xml": ["svg"], "application/pdf": ["pdf"], "application/msword": ["doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "video/mp4": ["mp4", "m4v"], "video/webm": ["webm"], "video/quicktime": ["mov"], "model/gltf-binary": ["glb"],
};
const DANGEROUS = new Set([
  "html", "htm", "xhtml", "xml", "js", "mjs", "cjs", "jsx", "ts", "php", "phtml", "asp", "aspx", "jsp", "py", "rb", "pl", "cgi",
  "exe", "msi", "dll", "bat", "cmd", "com", "scr", "sh", "bash", "ps1", "vbs", "jar", "apk", "app", "dmg", "swf", "hta",
]);

export const allowedExtensions = (accept) => {
  const tokens = String(accept || "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (!tokens.length) return null; // no accept attribute: only the dangerous list applies
  const set = new Set();
  for (const t of tokens) {
    if (t.startsWith(".")) set.add(t.slice(1));
    else if (GROUPS[t]) GROUPS[t].forEach((e) => set.add(e));
    else if (MIME_TO_EXT[t]) MIME_TO_EXT[t].forEach((e) => set.add(e));
  }
  return set;
};

/** Returns an error message for a refused file, or null when the file is fine. */
export const fileProblem = (file, accept) => {
  const parts = String(file.name || "").toLowerCase().split(".");
  const ext = parts.length > 1 ? parts.pop() : "";
  if (parts.slice(1).some((p) => DANGEROUS.has(p)) || DANGEROUS.has(ext)) return `"${file.name}" is not an allowed file type`;
  if (file.size > MAX_BYTES) return `"${file.name}" is larger than 50 MB`;
  const allowed = allowedExtensions(accept);
  if (allowed && !allowed.has(ext)) {
    return `"${file.name}" is not allowed here. Allowed: ${[...allowed].map((e) => e.toUpperCase()).join(", ")}`;
  }
  return null;
};

let installed = false;
export const installFileInputGuard = () => {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener(
    "change",
    (event) => {
      const input = event.target;
      if (!input || input.tagName !== "INPUT" || input.type !== "file" || !input.files?.length) return;
      for (const file of Array.from(input.files)) {
        const problem = fileProblem(file, input.getAttribute("accept"));
        if (problem) {
          event.stopImmediatePropagation();
          event.stopPropagation();
          input.value = "";
          toast.error(problem);
          return;
        }
      }
    },
    true,
  );
};
