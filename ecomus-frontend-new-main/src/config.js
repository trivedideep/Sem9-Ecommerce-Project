// Central API configuration — single source of truth for backend URLs.
// Values come from .env (REACT_APP_API_URL / REACT_APP_API_IMAGE_URL) with safe fallbacks.

const apiUrlRaw = (process.env.REACT_APP_API_URL || "http://localhost:8000/api/").replace(
  /\/+$/,
  ""
);

/** e.g. "http://localhost:8000/api/" — always ends with a single slash. */
export const API_BASE_URL = `${apiUrlRaw}/`;

/** e.g. "http://localhost:8000" — origin only, no path. */
export const API_ORIGIN = apiUrlRaw.replace(/\/api$/, "");

/** e.g. "http://localhost:8000/uploads/images/" — base for uploaded image files. */
export const API_IMAGE_URL = (
  process.env.REACT_APP_API_IMAGE_URL || `${API_ORIGIN}/uploads/images/`
).replace(/\/*$/, "/");

/**
 * Build the full URL for an uploaded image.
 * @param {string} filename - e.g. "1765180957705-intel_core_i9.jpg"
 * @returns {string} full URL, or "" when filename is missing.
 */
export const imageUrl = (filename) => (filename ? `${API_IMAGE_URL}${filename}` : "");

/**
 * Read the JWT from localStorage, tolerating both storage shapes:
 *   JSON.stringify(token)            -> "\"eyJ...\""
 *   JSON.stringify({ token })        -> "{\"token\":\"eyJ...\"}"
 * Raw/unparseable values are returned as-is.
 * @returns {string|null}
 */
export const getAuthToken = () => {
  const raw = localStorage.getItem("ecomustoken");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "string") return parsed || null;
    if (parsed && typeof parsed === "object") return parsed.token || raw;
    return raw;
  } catch {
    return raw;
  }
};
