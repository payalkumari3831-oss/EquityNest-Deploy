import crypto from "node:crypto";
import express from "express";
import SiteSettings from "../models/siteSettings.js";
import CmsPage from "../models/cmsPage.js";
import BlogPost from "../models/blogPost.js";
import JobOpening from "../models/jobOpening.js";
import Partner from "../models/partner.js";
import Testimonial from "../models/testimonial.js";
import FaqItem from "../models/faqItem.js";
import ContactInquiry from "../models/contactInquiry.js";
import { requireDatabase } from "../middleware/authMiddleware.js";
import { createSimpleRateLimiter } from "../utils/monitoring.js";

const router = express.Router();

const inquiryRateLimit = createSimpleRateLimiter({ windowMs: 10 * 60 * 1000, max: 10 });

const DEFAULT_PUBLIC_SETTINGS = {
  brandName: "INVESQORA",
  tagline: "Invest Beyond the Ordinary.",
  logoUrl: "",
  faviconUrl: "",
  supportEmail: "",
  phone: "",
  address: "",
  socialLinks: [],
  navLinks: [],
  footerLinks: [],
  announcementBanner: { enabled: false, text: "", linkUrl: "" },
  defaultSeoTitle: "INVESQORA – Invest Beyond the Ordinary",
  defaultSeoDescription: "AI-Powered Investment Platform. Track. Analyze. Grow."
};

// GET /api/cms/settings - Public global site settings
router.get("/settings", requireDatabase, async (req, res) => {
  try {
    const doc = await SiteSettings.findOne({ key: "global" }).select("-updatedBy -__v").lean();
    return res.status(200).json({ settings: doc || DEFAULT_PUBLIC_SETTINGS });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/pages - List published page summaries
router.get("/pages", requireDatabase, async (req, res) => {
  try {
    const pages = await CmsPage.find({ status: "published" })
      .select("slug title seoTitle seoDescription updatedAt")
      .sort({ slug: 1 })
      .lean();
    return res.status(200).json({ pages });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/pages/:slug - Get single published page
router.get("/pages/:slug", requireDatabase, async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const page = await CmsPage.findOne({ slug, status: "published" })
      .select("-updatedBy -__v")
      .lean();
    if (!page) {
      return res.status(404).json({ message: "Page not found." });
    }
    const visibleSections = Array.isArray(page.sections)
      ? page.sections.filter((s) => s.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0))
      : [];
    return res.status(200).json({ page: { ...page, sections: visibleSections } });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/posts - Published blog posts
router.get("/posts", requireDatabase, async (req, res) => {
  try {
    const category = String(req.query.category || "").trim();
    const search = String(req.query.q || "").trim();
    const filter = { status: "published" };
    if (category && category !== "All") filter.category = category;
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: safe, $options: "i" } },
        { excerpt: { $regex: safe, $options: "i" } }
      ];
    }
    const posts = await BlogPost.find(filter)
      .select("title slug excerpt coverImageUrl category tags authorName readTimeMinutes publishedAt createdAt")
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ posts });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/posts/:slug - Single published blog post
router.get("/posts/:slug", requireDatabase, async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const post = await BlogPost.findOne({ slug, status: "published" })
      .select("-updatedBy -__v")
      .lean();
    if (!post) return res.status(404).json({ message: "Article not found." });
    return res.status(200).json({ post });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/careers - Open job postings only
router.get("/careers", requireDatabase, async (req, res) => {
  try {
    const jobs = await JobOpening.find({ status: "open" })
      .select("-updatedBy -__v")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ jobs });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/partners - Published partners only
router.get("/partners", requireDatabase, async (req, res) => {
  try {
    const partners = await Partner.find({ status: "published" })
      .select("-updatedBy -__v")
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return res.status(200).json({ partners });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/testimonials - Published testimonials only
router.get("/testimonials", requireDatabase, async (req, res) => {
  try {
    const testimonials = await Testimonial.find({ status: "published" })
      .select("-updatedBy -__v")
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return res.status(200).json({ testimonials });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/cms/faqs - Published FAQs only
router.get("/faqs", requireDatabase, async (req, res) => {
  try {
    const faqs = await FaqItem.find({ status: "published" })
      .select("-updatedBy -__v")
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    return res.status(200).json({ faqs });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/cms/inquiries - Public contact form submission (rate-limited)
router.post("/inquiries", inquiryRateLimit, requireDatabase, async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const phone = String(req.body?.phone || "").trim().slice(0, 40);
    const subject = String(req.body?.subject || "General Inquiry").trim().slice(0, 180);
    const message = String(req.body?.message || "").trim();

    if (name.length < 2 || name.length > 120) {
      return res.status(400).json({ message: "Please provide a valid name (2–120 characters)." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }
    if (message.length < 10 || message.length > 3000) {
      return res.status(400).json({ message: "Message must be between 10 and 3,000 characters." });
    }

    const rawIp = String(req.ip || "");
    const ipHash = rawIp ? crypto.createHash("sha256").update(rawIp).digest("hex").slice(0, 24) : "";

    const created = await ContactInquiry.create({
      name,
      email,
      phone,
      subject,
      message,
      source: req.body?.source === "mobile" ? "mobile" : "web",
      ipHash
    });

    return res.status(201).json({
      message: "Thank you for contacting INVESQORA. Our team has received your inquiry.",
      inquiry: {
        id: created._id.toString(),
        status: created.status,
        createdAt: created.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to submit inquiry right now." });
  }
});

export default router;
