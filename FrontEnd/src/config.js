// Where the API lives. Set VITE_API_URL to the server's address (no /api).
const origin = (value) => (value || "").trim().replace(/\/+$/, "");

export const API_ORIGIN = origin(import.meta.env.VITE_API_URL) || "http://localhost:9000";
export const API_URL = `${API_ORIGIN}/api`;
export const SOCKET_URL = origin(import.meta.env.VITE_SOCKET_URL) || API_ORIGIN;

// Google login is hidden when this is empty.
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

// "demo" simulates ID verification. "ocr" shows the real upload form and needs
// KYC_MODE=ocr on the server.
export const KYC_MODE = import.meta.env.VITE_KYC_MODE === "ocr" ? "ocr" : "demo";

export const PLACEHOLDER_IMAGE = "/placeholder.svg";

export const getImageUrl = (path) => {
  if (!path) return PLACEHOLDER_IMAGE;
  if (/^https?:\/\//.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  // Demo photos ship with the website itself.
  return clean.startsWith("/seed/") ? clean : `${API_ORIGIN}${clean}`;
};
