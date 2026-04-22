// ============================================
// UNCLE DOSE STACK ENGINE — CONFIG
// ============================================
// Update these values with your real credentials
// ============================================

export const CONFIG = {
  // ---- AFFILIATE SETTINGS ----
  // Your Impact affiliate camref code from iHerb's program
  // Once you have it, paste it here. Example: "1011lwXYZ"
  // Leave empty string to use direct iHerb links (no commission tracking)
  IHERB_AFFILIATE_CODE: "",

  // ---- API SETTINGS ----
  // In production, API calls go through your serverless function
  // Set this to your Vercel serverless endpoint after deploying
  // Example: "/api/generate" (relative path on same domain)
  // For local dev, you can use the Anthropic API directly
  API_ENDPOINT: "/api/generate",

  // ---- BRANDING ----
  BRAND_NAME: "UNCLE DOSE",
  TOOL_NAME: "Stack Engine",
  ACCENT_COLOR: "#c8f547",
  BG_COLOR: "#0a0a0a",

  // ---- SOCIAL LINKS (shown in footer) ----
  THREADS_URL: "https://www.threads.net/@uncledose",
  // Add more as needed
};

// Helper: generates a tracked iHerb link
export function getAffiliateLink(supplementName) {
  const keyword = encodeURIComponent(supplementName);
  const baseUrl = `https://www.iherb.com/search?kw=${keyword}`;

  if (CONFIG.IHERB_AFFILIATE_CODE) {
    // Impact tracking link format
    return `https://iherb.prf.hn/click/camref:${CONFIG.IHERB_AFFILIATE_CODE}/destination:${encodeURIComponent(baseUrl)}`;
  }

  // Fallback: direct link (no tracking)
  return baseUrl;
}
