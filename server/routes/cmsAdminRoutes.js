import crypto from "node:crypto";
import express from "express";
import multer from "multer";
import SiteSettings from "../models/siteSettings.js";
import CmsPage from "../models/cmsPage.js";
import BlogPost from "../models/blogPost.js";
import JobOpening from "../models/jobOpening.js";
import Partner from "../models/partner.js";
import Testimonial from "../models/testimonial.js";
import FaqItem from "../models/faqItem.js";
import ContactInquiry from "../models/contactInquiry.js";
import MediaAsset from "../models/mediaAsset.js";
import { protect, requireAdmin, requireDatabase } from "../middleware/authMiddleware.js";
import {
  deleteCloudinaryAsset,
  isCloudinaryConfigured,
  uploadImageBuffer
} from "../services/cloudinaryService.js";

const router = express.Router();

// Protect every Admin CMS route with database, JWT auth, and admin role check
router.use(requireDatabase, protect, requireAdmin);

const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      const err = new Error("Only PNG, JPEG, and WebP images are allowed (SVG uploads are blocked for security).");
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  }
});

const isSafeUrl = (value) => {
  const s = String(value || "").trim();
  if (!s) return true;
  if (s.startsWith("/") && !s.startsWith("//")) return true;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:";
  } catch {
    return false;
  }
};

const toSlug = (raw) =>
  String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const stripMetaFields = (obj = {}) => {
  const clean = { ...obj };
  delete clean._id;
  delete clean.__v;
  delete clean.createdAt;
  delete clean.updatedAt;
  delete clean.updatedBy;
  return clean;
};

const validatePageUrls = (body = {}) => {
  const candidates = [
    body.ogImage,
    body.hero?.imageUrl,
    body.hero?.primaryCtaUrl,
    body.hero?.secondaryCtaUrl
  ];
  if (Array.isArray(body.sections)) {
    for (const sec of body.sections) {
      candidates.push(sec?.imageUrl, sec?.ctaUrl);
      if (Array.isArray(sec?.items)) {
        for (const item of sec.items) {
          candidates.push(item?.linkUrl);
        }
      }
    }
  }
  return candidates.every((u) => isSafeUrl(u));
};

const handleErr = (res, err) => {
  if (err?.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "Image exceeds the 5 MB maximum upload size." });
  }
  if (err?.name === "MulterError") {
    return res.status(400).json({ message: err.message || "Invalid file upload." });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ message: "A record with this unique slug/key already exists." });
  }
  return res.status(err?.status || 500).json({ message: err?.message || "Server error." });
};

// GET /api/admin/cms/overview
router.get("/overview", async (req, res) => {
  try {
    const [
      pagesTotal,
      pagesPublished,
      postsTotal,
      postsPublished,
      jobsOpen,
      partnersPublished,
      testimonialsPublished,
      faqsPublished,
      inquiriesNew,
      mediaTotal
    ] = await Promise.all([
      CmsPage.countDocuments(),
      CmsPage.countDocuments({ status: "published" }),
      BlogPost.countDocuments(),
      BlogPost.countDocuments({ status: "published" }),
      JobOpening.countDocuments({ status: "open" }),
      Partner.countDocuments({ status: "published" }),
      Testimonial.countDocuments({ status: "published" }),
      FaqItem.countDocuments({ status: "published" }),
      ContactInquiry.countDocuments({ status: "New" }),
      MediaAsset.countDocuments()
    ]);

    return res.status(200).json({
      cloudinaryConfigured: isCloudinaryConfigured(),
      counts: {
        pagesTotal,
        pagesPublished,
        postsTotal,
        postsPublished,
        jobsOpen,
        partnersPublished,
        testimonialsPublished,
        faqsPublished,
        inquiriesNew,
        mediaTotal
      }
    });
  } catch (err) {
    return handleErr(res, err);
  }
});

// SETTINGS
router.get("/settings", async (req, res) => {
  try {
    const settings = await SiteSettings.findOne({ key: "global" }).lean();
    return res.status(200).json({ settings: settings || null });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.put("/settings", async (req, res) => {
  try {
    const body = req.body || {};
    const urlFields = [body.logoUrl, body.faviconUrl, body.announcementBanner?.linkUrl];
    if (urlFields.some((u) => !isSafeUrl(u))) {
      return res.status(400).json({ message: "Invalid URL scheme in settings." });
    }
    const cleanLinks = (arr) =>
      Array.isArray(arr)
        ? arr
            .filter((l) => l && l.label && l.url && isSafeUrl(l.url))
            .map((l) => ({
              label: String(l.label).trim().slice(0, 80),
              url: String(l.url).trim().slice(0, 300),
              external: Boolean(l.external)
            }))
        : [];

    const update = {
      key: "global",
      brandName: String(body.brandName ?? "INVESQORA").trim().slice(0, 80),
      tagline: String(body.tagline ?? "Invest Beyond the Ordinary.").trim().slice(0, 160),
      logoUrl: String(body.logoUrl || "").trim().slice(0, 500),
      faviconUrl: String(body.faviconUrl || "").trim().slice(0, 500),
      supportEmail: String(body.supportEmail || "").trim().toLowerCase().slice(0, 160),
      phone: String(body.phone || "").trim().slice(0, 40),
      address: String(body.address || "").trim().slice(0, 300),
      socialLinks: cleanLinks(body.socialLinks),
      navLinks: cleanLinks(body.navLinks),
      footerLinks: cleanLinks(body.footerLinks),
      announcementBanner: {
        enabled: Boolean(body.announcementBanner?.enabled),
        text: String(body.announcementBanner?.text || "").trim().slice(0, 240),
        linkUrl: String(body.announcementBanner?.linkUrl || "").trim().slice(0, 300)
      },
      defaultSeoTitle: String(body.defaultSeoTitle || "INVESQORA – Invest Beyond the Ordinary").trim().slice(0, 120),
      defaultSeoDescription: String(body.defaultSeoDescription || "").trim().slice(0, 300),
      updatedBy: req.user._id
    };

    const saved = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      update,
      { new: true, upsert: true, runValidators: true }
    );
    return res.status(200).json({ settings: saved });
  } catch (err) {
    return handleErr(res, err);
  }
});

// PAGES
router.get("/pages", async (req, res) => {
  try {
    const pages = await CmsPage.find().sort({ slug: 1 }).lean();
    return res.status(200).json({ pages });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.post("/pages", async (req, res) => {
  try {
    const body = stripMetaFields(req.body || {});
    const slug = toSlug(body.slug || body.title);
    if (!slug || !body.title) {
      return res.status(400).json({ message: "Title and valid slug are required." });
    }
    if (!validatePageUrls(body)) {
      return res.status(400).json({ message: "Invalid URL scheme in page fields." });
    }
    const created = await CmsPage.create({
      ...body,
      slug,
      updatedBy: req.user._id
    });
    return res.status(201).json({ page: created });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.put("/pages/:id", async (req, res) => {
  try {
    const body = stripMetaFields(req.body || {});
    if (!validatePageUrls(body)) {
      return res.status(400).json({ message: "Invalid URL scheme in page fields." });
    }
    const update = { ...body, updatedBy: req.user._id };
    if (update.slug) update.slug = toSlug(update.slug);
    else delete update.slug;
    const updated = await CmsPage.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ message: "Page not found." });
    return res.status(200).json({ page: updated });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.delete("/pages/:id", async (req, res) => {
  try {
    const deleted = await CmsPage.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Page not found." });
    return res.status(200).json({ message: "Page deleted." });
  } catch (err) {
    return handleErr(res, err);
  }
});

// Helper factory for standard CRUD collections
function mountCrud(resourcePath, Model, responseKey, options = {}) {
  const { listSort = { createdAt: -1 }, normalize } = options;

  router.get(`/${resourcePath}`, async (req, res) => {
    try {
      const items = await Model.find().sort(listSort).lean();
      return res.status(200).json({ [responseKey]: items });
    } catch (err) {
      return handleErr(res, err);
    }
  });

  router.post(`/${resourcePath}`, async (req, res) => {
    try {
      const cleanBody = stripMetaFields(req.body || {});
      const payload = normalize ? normalize(cleanBody, false) : cleanBody;
      if (payload.__error) return res.status(400).json({ message: payload.__error });
      payload.updatedBy = req.user._id;
      const created = await Model.create(payload);
      return res.status(201).json({ item: created });
    } catch (err) {
      return handleErr(res, err);
    }
  });

  router.put(`/${resourcePath}/:id`, async (req, res) => {
    try {
      const cleanBody = stripMetaFields(req.body || {});
      const payload = normalize ? normalize(cleanBody, true) : cleanBody;
      if (payload.__error) return res.status(400).json({ message: payload.__error });
      payload.updatedBy = req.user._id;
      const updated = await Model.findByIdAndUpdate(req.params.id, payload, {
        new: true,
        runValidators: true
      });
      if (!updated) return res.status(404).json({ message: "Record not found." });
      return res.status(200).json({ item: updated });
    } catch (err) {
      return handleErr(res, err);
    }
  });

  router.delete(`/${resourcePath}/:id`, async (req, res) => {
    try {
      const deleted = await Model.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Record not found." });
      return res.status(200).json({ message: "Deleted successfully." });
    } catch (err) {
      return handleErr(res, err);
    }
  });
}

mountCrud("posts", BlogPost, "posts", {
  listSort: { createdAt: -1 },
  normalize: (b, isUpdate = false) => {
    if (!isUpdate && !b.title) return { __error: "Post title is required." };
    if (isUpdate && b.title !== undefined && !String(b.title).trim()) {
      return { __error: "Post title cannot be empty." };
    }
    if (!isSafeUrl(b.coverImageUrl)) return { __error: "Invalid cover image URL." };
    const next = { ...b };
    if (!isUpdate || (b.slug !== undefined && String(b.slug).trim() !== "")) {
      const slug = toSlug(b.slug || b.title);
      if (!slug) return { __error: "Valid post slug is required." };
      next.slug = slug;
    } else {
      delete next.slug;
    }
    if (!isUpdate || b.status !== undefined) {
      const status = b.status === "published" ? "published" : "draft";
      next.status = status;
      next.publishedAt = status === "published" ? b.publishedAt || new Date() : b.publishedAt || null;
    }
    return next;
  }
});

mountCrud("careers", JobOpening, "jobs", {
  listSort: { createdAt: -1 },
  normalize: (b) => {
    if (!b.title) return { __error: "Job title is required." };
    if (!isSafeUrl(b.applyUrl)) return { __error: "Invalid application URL." };
    return { ...b };
  }
});

mountCrud("partners", Partner, "partners", {
  listSort: { displayOrder: 1, createdAt: -1 },
  normalize: (b) => {
    if (!b.name) return { __error: "Partner name is required." };
    if (!isSafeUrl(b.logoUrl) || !isSafeUrl(b.websiteUrl)) return { __error: "Invalid URL." };
    return { ...b };
  }
});

mountCrud("testimonials", Testimonial, "testimonials", {
  listSort: { displayOrder: 1, createdAt: -1 },
  normalize: (b) => {
    if (!b.authorName || !b.quote) return { __error: "Author name and quote are required." };
    if (!isSafeUrl(b.avatarUrl)) return { __error: "Invalid avatar URL." };
    return { ...b };
  }
});

mountCrud("faqs", FaqItem, "faqs", {
  listSort: { displayOrder: 1, createdAt: 1 },
  normalize: (b) => {
    if (!b.question || !b.answer) return { __error: "Question and answer are required." };
    return { ...b };
  }
});

// CONTACT INQUIRIES
router.get("/inquiries", async (req, res) => {
  try {
    const status = String(req.query.status || "").trim();
    const filter = ["New", "In Progress", "Resolved"].includes(status) ? { status } : {};
    const inquiries = await ContactInquiry.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    return res.status(200).json({ inquiries });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.patch("/inquiries/:id", async (req, res) => {
  try {
    const updates = {};
    if (["New", "In Progress", "Resolved"].includes(req.body?.status)) {
      updates.status = req.body.status;
    }
    if (typeof req.body?.adminNotes === "string") {
      updates.adminNotes = req.body.adminNotes.trim().slice(0, 2000);
    }
    const updated = await ContactInquiry.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) return res.status(404).json({ message: "Inquiry not found." });
    return res.status(200).json({ inquiry: updated });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.delete("/inquiries/:id", async (req, res) => {
  try {
    const deleted = await ContactInquiry.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Inquiry not found." });
    return res.status(200).json({ message: "Inquiry deleted." });
  } catch (err) {
    return handleErr(res, err);
  }
});

// MEDIA LIBRARY (Cloudinary with graceful 503 fallback + external HTTPS URL support)
router.get("/media", async (req, res) => {
  try {
    const assets = await MediaAsset.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.status(200).json({
      cloudinaryConfigured: isCloudinaryConfigured(),
      assets
    });
  } catch (err) {
    return handleErr(res, err);
  }
});

const uploadSingleImage = (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) return handleErr(res, err);
    return next();
  });
};

router.post("/media/upload", uploadSingleImage, async (req, res) => {
  try {
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        code: "CLOUDINARY_NOT_CONFIGURED",
        message:
          "Cloudinary is not configured on the backend yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Render, or save an external HTTPS image URL via POST /api/admin/cms/media/external."
      });
    }
    if (!req.file?.buffer) {
      return res.status(400).json({ message: "Image file is required (field name: file)." });
    }
    const uploaded = await uploadImageBuffer(req.file.buffer, {
      folder: req.body?.folder || "invesqora/cms"
    });
    const asset = await MediaAsset.create({
      publicId: uploaded.publicId,
      secureUrl: uploaded.secureUrl,
      originalName: String(req.file.originalname || "").slice(0, 200),
      mimeType: req.file.mimetype,
      bytes: uploaded.bytes,
      width: uploaded.width,
      height: uploaded.height,
      folder: String(req.body?.folder || "invesqora/cms").slice(0, 120),
      altText: String(req.body?.altText || "").trim().slice(0, 200),
      provider: "cloudinary",
      uploadedBy: req.user._id
    });
    return res.status(201).json({ asset });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.post("/media/external", async (req, res) => {
  try {
    const secureUrl = String(req.body?.secureUrl || "").trim();
    if (!/^https:\/\//i.test(secureUrl) || !isSafeUrl(secureUrl)) {
      return res.status(400).json({ message: "A valid HTTPS image URL is required." });
    }
    const asset = await MediaAsset.create({
      publicId: `external_${crypto.randomUUID()}`,
      secureUrl: secureUrl.slice(0, 600),
      originalName: String(req.body?.originalName || "External image").trim().slice(0, 200),
      altText: String(req.body?.altText || "").trim().slice(0, 200),
      folder: "external",
      provider: "external",
      uploadedBy: req.user._id
    });
    return res.status(201).json({ asset });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.patch("/media/:id", async (req, res) => {
  try {
    const altText = String(req.body?.altText || "").trim().slice(0, 200);
    const updated = await MediaAsset.findByIdAndUpdate(
      req.params.id,
      { altText },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Media asset not found." });
    return res.status(200).json({ asset: updated });
  } catch (err) {
    return handleErr(res, err);
  }
});

router.delete("/media/:id", async (req, res) => {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: "Media asset not found." });
    if (asset.provider === "cloudinary") {
      await deleteCloudinaryAsset(asset.publicId);
    }
    await MediaAsset.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: "Media asset deleted." });
  } catch (err) {
    return handleErr(res, err);
  }
});

export default router;
