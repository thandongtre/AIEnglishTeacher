// Root-level entry point for Wrangler commands that target the repository root.
// Cloudflare Pages Git deployments use public/_worker.js.
import worker from "./public/index.js";
export default worker;
