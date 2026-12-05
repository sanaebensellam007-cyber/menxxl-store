"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function Uploader() {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      for (const [i, file] of Array.from(files).entries()) {
        setStatus(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
        const res = await fetch("/api/admin/media/presign", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ filename: file.name, contentType: file.type || "application/octet-stream" }),
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) throw new Error(data.error ?? "Could not start the upload");
        const put = await fetch(data.url, { method: "PUT", body: file, headers: { "content-type": file.type || "application/octet-stream" } });
        if (!put.ok) throw new Error(`Upload failed (${put.status}). Check the bucket CORS settings.`);
      }
      setStatus("Done.");
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ad-bar">
      <input type="file" multiple disabled={busy} onChange={(e) => onFiles(e.target.files)} />
      {status && <span className="ad-note">{status}</span>}
    </div>
  );
}
