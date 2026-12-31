import { v2 as cloudinary } from "cloudinary";

const getConfig = () => {
  const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = String(process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = String(process.env.CLOUDINARY_API_SECRET || "").trim();
  return { cloudName, apiKey, apiSecret };
};

export const isCloudinaryConfigured = () => {
  const { cloudName, apiKey, apiSecret } = getConfig();
  return Boolean(cloudName && apiKey && apiSecret);
};

const ensureConfigured = () => {
  const { cloudName, apiKey, apiSecret } = getConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    const err = new Error(
      "Cloudinary media uploads are not configured yet. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the backend, or add an external HTTPS image URL."
    );
    err.status = 503;
    throw err;
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
  });
};

export const uploadImageBuffer = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    try {
      ensureConfigured();
    } catch (err) {
      return reject(err);
    }

    const folder = String(options.folder || "invesqora/cms").replace(/[^a-zA-Z0-9/_-]/g, "");
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder || "invesqora/cms",
        resource_type: "image",
        allowed_formats: ["png", "jpg", "jpeg", "webp"],
        use_filename: false,
        unique_filename: true
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          bytes: result.bytes || 0,
          width: result.width || 0,
          height: result.height || 0,
          format: result.format || ""
        });
      }
    );

    stream.end(buffer);
  });

export const deleteCloudinaryAsset = async (publicId) => {
  if (!publicId) return { ok: true, skipped: true };
  if (!isCloudinaryConfigured()) {
    return { ok: false, skipped: true, reason: "Cloudinary not configured" };
  }
  ensureConfigured();
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  return { ok: true, result: result?.result || "ok" };
};
