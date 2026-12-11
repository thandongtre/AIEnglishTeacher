// Cloudflare Pages Advanced Mode entry point.
// Reuse the existing Worker API and let it serve static assets via env.ASSETS.
import worker from "./index.js";
export default worker;
