import { getUserSession, isConfiguredAdmin } from "@/lib/session";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_MULTIPART_OVERHEAD = 64 * 1024;
const UPLOAD_WINDOW_MS = 15 * 60 * 1000;
const MAX_UPLOADS_PER_WINDOW = 10;
const uploadAttempts = new Map();
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function consumeUploadSlot(userId) {
  const now = Date.now();
  for (const [currentUserId, entry] of uploadAttempts) {
    if (entry.resetAt <= now) uploadAttempts.delete(currentUserId);
  }

  const current = uploadAttempts.get(userId);
  if (!current || current.resetAt <= now) {
    uploadAttempts.set(userId, {
      count: 1,
      resetAt: now + UPLOAD_WINDOW_MS,
    });
    return { allowed: true, retryAfter: 0 };
  }

  if (current.count >= MAX_UPLOADS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfter: Math.ceil((current.resetAt - now) / 1000),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

function matchesImageSignature(bytes, mimeType) {
  if (
    mimeType === "image/jpeg" ||
    mimeType === "image/jpg"
  ) {
    return bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return (
    mimeType === "image/webp" &&
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

export async function POST(request) {
  const requestOrigin = new URL(request.url).origin;
  if (request.headers.get("origin") !== requestOrigin) {
    return Response.json(
      { success: false, message: "Upload requests must come from this site." },
      { status: 403 },
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_IMAGE_SIZE + MAX_MULTIPART_OVERHEAD
  ) {
    return Response.json(
      { success: false, message: "Image size must be 5 MiB or less." },
      { status: 413 },
    );
  }

  let user;

  try {
    user = await getUserSession();
  } catch {
    return Response.json(
      { success: false, message: "Could not verify the current session." },
      { status: 500 },
    );
  }

  if (!user) {
    return Response.json(
      { success: false, message: "Authentication is required to upload images." },
      { status: 401 },
    );
  }

  if (!isConfiguredAdmin(user)) {
    return Response.json(
      { success: false, message: "Configured administrator access is required." },
      { status: 403 },
    );
  }

  const rateLimit = consumeUploadSlot(user.id);
  if (!rateLimit.allowed) {
    return Response.json(
      { success: false, message: "Upload limit reached. Try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfter) },
      },
    );
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return Response.json(
      { success: false, message: "Image upload is not configured." },
      { status: 500 },
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json(
      { success: false, message: "Expected a multipart image upload." },
      { status: 400 },
    );
  }

  const image = formData.get("image");
  if (!image || typeof image === "string") {
    return Response.json(
      { success: false, message: "An image file is required." },
      { status: 400 },
    );
  }

  const mimeType = image.type.toLowerCase();
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
    return Response.json(
      {
        success: false,
        message: "Supported image formats are JPEG, PNG, and WEBP.",
      },
      { status: 415 },
    );
  }

  if (image.size <= 0 || image.size > MAX_IMAGE_SIZE) {
    return Response.json(
      { success: false, message: "Image size must be 5 MiB or less." },
      { status: 413 },
    );
  }

  let imageBytes;
  try {
    imageBytes = new Uint8Array(await image.arrayBuffer());
  } catch {
    return Response.json(
      { success: false, message: "Could not read the uploaded image." },
      { status: 400 },
    );
  }
  if (
    imageBytes.length > MAX_IMAGE_SIZE ||
    !matchesImageSignature(imageBytes, mimeType)
  ) {
    return Response.json(
      { success: false, message: "The image content does not match its file type." },
      { status: 415 },
    );
  }

  const uploadData = new FormData();
  uploadData.append("image", image, image.name);
  const name = formData.get("name");
  if (typeof name === "string" && name.trim()) {
    uploadData.append("name", name.trim().slice(0, 120));
  }

  const uploadUrl = new URL("https://api.imgbb.com/1/upload");
  uploadUrl.searchParams.set("key", apiKey);

  try {
    const response = await fetch(uploadUrl, {
      method: "POST",
      body: uploadData,
      cache: "no-store",
    });
    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.success || !result?.data?.url) {
      return Response.json(
        {
          success: false,
          message:
            result?.error?.message || "The image hosting service rejected the upload.",
        },
        { status: 502 },
      );
    }

    return Response.json({ success: true, data: { url: result.data.url } });
  } catch {
    return Response.json(
      { success: false, message: "Could not connect to the image hosting service." },
      { status: 502 },
    );
  }
}