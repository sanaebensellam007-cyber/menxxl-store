import "server-only";
import { DeleteObjectCommand, GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let client: S3Client | undefined;

export function storageReady() {
  return Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY && !String(process.env.S3_ACCESS_KEY_ID).includes("REPLACE_ME"));
}

function s3() {
  if (!storageReady()) throw new Error("File storage is not configured (S3_* settings)");
  if (!client) {
    client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.S3_ENDPOINT),
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
    });
  }
  return client;
}
const bucket = () => process.env.S3_BUCKET!;

export type StoredFile = { key: string; size: number; modified: Date | null };

export async function listFiles(): Promise<StoredFile[]> {
  const out: StoredFile[] = [];
  let token: string | undefined;
  do {
    const res = await s3().send(new ListObjectsV2Command({ Bucket: bucket(), ContinuationToken: token, MaxKeys: 1000 }));
    for (const o of res.Contents ?? []) if (o.Key) out.push({ key: o.Key, size: o.Size ?? 0, modified: o.LastModified ?? null });
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token && out.length < 5000);
  return out.sort((a, b) => (b.modified?.getTime() ?? 0) - (a.modified?.getTime() ?? 0));
}

/** Clean file name into a storage key under uploads/YYYY-MM/. */
export function keyFor(filename: string) {
  const clean = filename.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || "file";
  const d = new Date();
  return `uploads/${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}/${Date.now().toString(36)}-${clean}`;
}

export async function uploadUrl(key: string, contentType: string) {
  return getSignedUrl(s3(), new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType || "application/octet-stream" }), { expiresIn: 900 });
}

export async function downloadUrl(key: string, disposition: "attachment" | "inline", seconds = 120) {
  const name = key.split("/").pop()!.replace(/^[a-z0-9]+-/, "");
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: bucket(), Key: key, ResponseContentDisposition: `${disposition}; filename="${name.replace(/"/g, "")}"` }),
    { expiresIn: seconds },
  );
}

export async function deleteFile(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
}
