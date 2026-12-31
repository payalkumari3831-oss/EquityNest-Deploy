/**
 * Idempotent CMS seed script for INVESQORA.
 * - Never overwrites existing admin edits (uses $setOnInsert).
 * - Never fabricates testimonials, client logos, achievements, or financial figures.
 *
 * Usage: node server/scripts/seedCmsDefaults.js
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import SiteSettings from "../models/siteSettings.js";
import CmsPage from "../models/cmsPage.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const DEFAULT_SETTINGS = {
  key: "global",
  brandName: "INVESQORA",
  tagline: "Invest Beyond the Ordinary.",
  supportEmail: "",
  phone: "",
  address: "",
  socialLinks: [],
  navLinks: [
    { label: "Home", url: "/", external: false },
    { label: "About", url: "/about", external: false },
    { label: "Services", url: "/services", external: false },
    { label: "Blog", url: "/blog", external: false },
    { label: "Careers", url: "/careers", external: false },
    { label: "Partners", url: "/partners", external: false },
    { label: "Testimonials", url: "/testimonials", external: false },
    { label: "FAQs", url: "/faqs", external: false },
    { label: "Contact", url: "/contact", external: false }
  ],
  footerLinks: [
    { label: "About Us", url: "/about", external: false },
    { label: "Services", url: "/services", external: false },
    { label: "Careers", url: "/careers", external: false },
    { label: "FAQs", url: "/faqs", external: false },
    { label: "Privacy & Terms", url: "/legal", external: false }
  ],
  announcementBanner: { enabled: false, text: "", linkUrl: "" },
  defaultSeoTitle: "INVESQORA – Invest Beyond the Ordinary",
  defaultSeoDescription: "AI-Powered Investment Platform. Track. Analyze. Grow."
};

const DEFAULT_PAGES = [
  {
    slug: "home",
    title: "Home",
    status: "published",
    seoTitle: "INVESQORA – Invest Beyond the Ordinary",
    seoDescription: "AI-Powered Investment Platform. Track. Analyze. Grow.",
    hero: {
      eyebrow: "AI-POWERED FINTECH PLATFORM",
      heading: "Invest Beyond the Ordinary.",
      subheading:
        "Track portfolios, analyze diversification risk, model SIP growth, follow structured learning lessons, and explore concepts with Gemini-powered AI guidance.",
      primaryCtaLabel: "Open Platform",
      primaryCtaUrl: "/app",
      secondaryCtaLabel: "Explore Services",
      secondaryCtaUrl: "/services"
    },
    sections: [
      {
        id: "platform-features",
        type: "cards",
        eyebrow: "CORE CAPABILITIES",
        heading: "Built for Clarity and Informed Decisions",
        order: 1,
        visible: true,
        items: [
          {
            title: "AI Investment Assistant",
            description: "Ask educational finance questions with Gemini-powered formatted explanations.",
            icon: "Bot",
            linkLabel: "Try AI Assistant",
            linkUrl: "/app"
          },
          {
            title: "Portfolio Management",
            description: "Track holdings, asset allocation, and buy/sell transaction records in one workspace.",
            icon: "BriefcaseBusiness",
            linkLabel: "View Portfolio",
            linkUrl: "/app"
          },
          {
            title: "SIP Calculator",
            description: "Model monthly SIP contributions, time horizons, and illustrative compounding projections.",
            icon: "Calculator",
            linkLabel: "Plan SIP",
            linkUrl: "/app"
          },
          {
            title: "Investment Learning Journey",
            description: "21 structured lessons and 3 quizzes across Beginner, Intermediate, and Advanced tracks.",
            icon: "GraduationCap",
            linkLabel: "Start Learning",
            linkUrl: "/app"
          }
        ]
      }
    ]
  },
  {
    slug: "about",
    title: "About Us",
    status: "published",
    seoTitle: "About Us | INVESQORA",
    seoDescription: "Learn about INVESQORA's mission to make portfolio tracking and financial learning transparent.",
    hero: {
      eyebrow: "ABOUT INVESQORA",
      heading: "Clarity-First Financial Intelligence",
      subheading:
        "INVESQORA brings portfolio tracking, educational AI guidance, SIP planning, and structured investing lessons into one calm, transparent workspace."
    },
    sections: [
      {
        id: "mission",
        type: "text",
        eyebrow: "OUR APPROACH",
        heading: "Transparency Over Hype",
        body: "We label illustrative and sample market snapshots explicitly, avoid guaranteed-return claims, and separate human education from broker execution. Add your company story, leadership details, and milestones from the Admin CMS.",
        order: 1,
        visible: true
      }
    ]
  },
  {
    slug: "services",
    title: "Services & Products",
    status: "published",
    seoTitle: "Services & Products | INVESQORA",
    seoDescription: "Explore INVESQORA's actual implemented web and Android FinTech tools.",
    hero: {
      eyebrow: "SERVICES & PRODUCTS",
      heading: "Tools Designed Around Every Stage of Learning",
      subheading: "Available across Web and Android with unified backend APIs."
    },
    sections: [
      {
        id: "core-services",
        type: "cards",
        heading: "What INVESQORA Offers Today",
        order: 1,
        visible: true,
        items: [
          { title: "AI Investment Assistant", description: "Educational Gemini-powered assistant with quantitative fallback engine.", icon: "Bot", badge: "Live" },
          { title: "Portfolio & Asset Allocation", description: "Track holdings, diversification, and buy/sell activity records.", icon: "PieChart", badge: "Live" },
          { title: "Market Overview & Watchlist", description: "Monitor watchlists and clearly labeled sample market snapshots.", icon: "TrendingUp", badge: "Sample Data" },
          { title: "SIP Calculator", description: "Interactive compounding projections in INR.", icon: "Calculator", badge: "Live" },
          { title: "Learning Journey", description: "3 tracks, 21 structured lessons, and self-assessment quizzes.", icon: "GraduationCap", badge: "Live" },
          { title: "Web & Android Apps", description: "Responsive web platform and standalone Android preview APK.", icon: "Smartphone", badge: "Live" }
        ]
      }
    ]
  },
  {
    slug: "blog",
    title: "Blog & Insights",
    status: "published",
    seoTitle: "Blog & Insights | INVESQORA",
    seoDescription: "Educational articles and product updates published by the INVESQORA team.",
    hero: {
      eyebrow: "BLOG & INSIGHTS",
      heading: "Guides, Explainers & Updates",
      subheading: "Articles published directly through the INVESQORA Admin CMS."
    },
    sections: []
  },
  {
    slug: "careers",
    title: "Careers",
    status: "published",
    seoTitle: "Careers | INVESQORA",
    seoDescription: "Explore open roles at INVESQORA.",
    hero: {
      eyebrow: "CAREERS",
      heading: "Build the Future of Transparent FinTech",
      subheading: "Check open roles published by our team below."
    },
    sections: []
  },
  {
    slug: "contact",
    title: "Contact Us",
    status: "published",
    seoTitle: "Contact Us | INVESQORA",
    seoDescription: "Get in touch with the INVESQORA team for support, feedback, or partnerships.",
    hero: {
      eyebrow: "CONTACT US",
      heading: "We'd Love to Hear From You",
      subheading: "Send us a message and our team will review it inside the Admin portal."
    },
    sections: []
  },
  {
    slug: "partners",
    title: "Clients & Partners",
    status: "published",
    seoTitle: "Clients & Partners | INVESQORA",
    seoDescription: "Organizations and partners collaborating with INVESQORA.",
    hero: {
      eyebrow: "CLIENTS & PARTNERS",
      heading: "Growing Together",
      subheading: "Verified partner organizations published via the INVESQORA Admin CMS."
    },
    sections: []
  },
  {
    slug: "testimonials",
    title: "Testimonials & Reviews",
    status: "published",
    seoTitle: "Testimonials & Reviews | INVESQORA",
    seoDescription: "Verified feedback shared by INVESQORA users.",
    hero: {
      eyebrow: "TESTIMONIALS",
      heading: "What Our Users Say",
      subheading: "Only verified, real user reviews published by administrators appear here."
    },
    sections: []
  },
  {
    slug: "faqs",
    title: "FAQs",
    status: "published",
    seoTitle: "FAQs | INVESQORA",
    seoDescription: "Frequently asked questions about INVESQORA.",
    hero: {
      eyebrow: "FREQUENTLY ASKED QUESTIONS",
      heading: "Answers to Common Questions",
      subheading: "Managed dynamically from the INVESQORA Admin CMS."
    },
    sections: []
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    status: "draft",
    seoTitle: "Privacy Policy | INVESQORA",
    seoDescription: "Privacy policy for INVESQORA.",
    hero: {
      eyebrow: "LEGAL",
      heading: "Privacy Policy",
      subheading: "Draft template — review with legal counsel before publishing."
    },
    sections: [
      {
        id: "privacy-body",
        type: "legal",
        heading: "Privacy Policy [Draft]",
        body: "### Overview\nReplace this draft with your reviewed INVESQORA Privacy Policy detailing what account, analytics, and feedback data is collected, how it is protected, and how users can request deletion.\n\n### Security\nNever publish sensitive credentials or unreviewed legal commitments.",
        order: 1,
        visible: true
      }
    ]
  },
  {
    slug: "terms",
    title: "Terms of Service",
    status: "draft",
    seoTitle: "Terms of Service | INVESQORA",
    seoDescription: "Terms of service for INVESQORA.",
    hero: {
      eyebrow: "LEGAL",
      heading: "Terms of Service",
      subheading: "Draft template — review with legal counsel before publishing."
    },
    sections: [
      {
        id: "terms-body",
        type: "legal",
        heading: "Terms of Service [Draft]",
        body: "### Educational Platform Notice\nReplace this draft with your reviewed INVESQORA Terms of Service. Clearly state that INVESQORA provides educational tools, portfolio tracking, and AI-assisted explanations rather than broker execution or SEBI-registered financial advice.",
        order: 1,
        visible: true
      }
    ]
  }
];

async function run() {
  await connectDB();
  await SiteSettings.updateOne(
    { key: "global" },
    { $setOnInsert: DEFAULT_SETTINGS },
    { upsert: true }
  );
  console.log("SiteSettings initialized (non-destructive).");

  for (const page of DEFAULT_PAGES) {
    await CmsPage.updateOne(
      { slug: page.slug },
      { $setOnInsert: page },
      { upsert: true }
    );
  }
  console.log(`CmsPage defaults ensured (${DEFAULT_PAGES.length} records, non-destructive).`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
