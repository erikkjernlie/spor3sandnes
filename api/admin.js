import { admin } from "../server/http.js";
import { blobStore } from "../server/storage.js";

export default function handler(req, res) {
  return admin(req, res, blobStore, process.env);
}
