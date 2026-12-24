const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const WS_BASE_URL = API_BASE_URL
  .replace(/^https:/, "wss:")
  .replace(/^http:/, "ws:");

export { API_BASE_URL, WS_BASE_URL };