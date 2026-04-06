import type { VercelRequest, VercelResponse } from "@vercel/node";
import { list } from "@vercel/blob";

/** Served from `public/meny.pdf` when no menu is uploaded to Vercel Blob (Admin). */
const FALLBACK_MENU_PATH = "/meny.pdf";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "private, no-cache, no-store, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  res.setHeader("CDN-Cache-Control", "no-store");

  try {
    // List all blobs with menu/ prefix and find the latest PDF by upload date
    const { blobs } = await list({ prefix: "menu/meny-" });

    if (blobs.length > 0) {
      // Sort by uploadedAt descending to get the newest
      blobs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      return res.redirect(302, blobs[0].url);
    }

    return res.redirect(302, FALLBACK_MENU_PATH);
  } catch (error) {
    console.error("Menu redirect failed:", error);
    return res.redirect(302, FALLBACK_MENU_PATH);
  }
}
