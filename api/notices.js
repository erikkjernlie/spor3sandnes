import { publicNotices } from "../server/http.js";
import { blobStore } from "../server/storage.js";

export default function handler(req, res) {
  return publicNotices(req, res, blobStore);
}
