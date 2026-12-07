import { gzipSync, gunzipSync, strFromU8, strToU8 } from "fflate";
import { validateProgressSnapshot, type ProgressSnapshot } from "./dataTransferService";

export function encodeProgress(snapshot: ProgressSnapshot): string {
  const bytes = gzipSync(strToU8(JSON.stringify(snapshot)), { level: 6 });
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const encoded = btoa(binary);
  if (encoded.length > 900_000) throw new Error("Progress backup is too large for cloud sync. Download Progress and contact the parent administrator.");
  return encoded;
}

export function decodeProgress(payload: string): ProgressSnapshot {
  const bytes = Uint8Array.from(atob(payload), character => character.charCodeAt(0));
  return validateProgressSnapshot(JSON.parse(strFromU8(gunzipSync(bytes))));
}
