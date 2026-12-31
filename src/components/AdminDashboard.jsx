import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Briefcase,
  Database,
  FileText,
  Globe,
  HelpCircle,
  Image,
  Inbox,
  LayoutDashboard,
  MessageSquareQuote,
  PackagePlus,
  ReceiptText,
  Settings,
  UserCog,
  Users,
} from 'lucide-react';
import AdminAnalyticsPanel from './AdminAnalyticsPanel';
import ManageUsers from './ManageUsers';
import ManageStocks from './ManageStocks';
import ManageTransactions from './ManageTransactions';
import CmsPagesManager from './admin/CmsPagesManager';
import CmsCollectionManager from './admin/CmsCollectionManager';
import CmsInquiriesManager from './admin/CmsInquiriesManager';
import CmsMediaLibrary from './admin/CmsMediaLibrary';
import CmsSiteSettings from './admin/CmsSiteSettings';
import { cmsAdminFetch } from './admin/cmsApi';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';
import './admin/AdminCms.css';

const TAB_GROUPS = [
  {
    label: 'Overview',
    tabs: [
      { id: 'overview', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Website CMS',
    tabs: [
      { id: 'pages', label: 'Pages', icon: FileText },
      { id: 'blog', label: 'Blog', icon: Globe },
      { id: 'careers', label: 'Careers', icon: Briefcase },
      { id: 'partners', label: 'Partners', icon: Users },
      { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { id: 'faqs', label: 'FAQs', icon: HelpCircle },
      { id: 'inquiries', label: 'Inquiries', icon: Inbox },
      { id: 'media', label: 'Media', icon: Image },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
  {
    label: 'Operations',
    tabs: [
      { id: 'users', label: 'Users', icon: UserCog },
      { id: 'stocks', label: 'Stocks', icon: PackagePlus },
      { id: 'transactions', label: 'Transactions', icon: ReceiptText },
    ],
  },
];

function AdminDashboard() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [liveStats, setLiveStats] = useState(null);
  const [cmsOverview, setCmsOverview] = useState(null);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    let active = true;
    setStatsError('');
    Promise.all([
      cmsAdminFetch('/admin/stats', {}, token),
      cmsAdminFetch('/admin/cms/overview', {}, token),
    ])
      .then(([statsRes, cmsRes]) => {
        if (!active) return;
        setLiveStats(statsRes);
        setCmsOverview(cmsRes);
      })
      .catch((err) => {
        if (active) setStatsError(err.message || 'Unable to load live admin stats.');
      });
    return () => {
      active = false;
    };
  }, [token, activeTab]);

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <span style={{ display: 'inline-block', fontSize: 10.5, fontWeight: 700, letterSpacing: '1.2px', textTransform: 'uppercase', color: '#dcd2ff', marginBottom: 6 }}>
            Administration Portal
          </span>
          <h1>INVESQORA Admin &amp; CMS Portal</h1>
          <p>
            Manage live platform analytics, users, stocks, transactions, website pages, media,
            and inquiries directly in MongoDB.
          </p>
        </div>
        <div className="cms-header-pills">
          <span className={`cms-status-pill ${statsError ? 'warn' : liveStats ? 'ok' : ''}`}>
            <Database size={13} />
            {statsError ? 'Sync Issue' : liveStats ? 'MongoDB Connected' : 'Connecting...'}
          </span>
          {cmsOverview ? (
            <span className={`cms-status-pill ${cmsOverview.cloudinaryConfigured ? 'ok' : 'warn'}`}>
              <Image size={13} />
              {cmsOverview.cloudinaryConfigured ? 'Cloudinary Ready' : 'Media Fallback Mode'}
            </span>
          ) : null}
        </div>
      </div>

      <div className="cms-portal">
        <div className="cms-nav-shell" role="tablist" aria-label="Admin and CMS sections">
          <div className="cms-nav-groups">
            {TAB_GROUPS.map((group) => (
              <div className="cms-nav-group" key={group.label}>
                <span className="cms-nav-group-label">{group.label}</span>
                <div className="cms-tabs">
                  {group.tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        className={`cms-tab ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <Icon size={15} />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            {statsError ? <div className="cms-notice error">{statsError}</div> : null}

            <div className="cms-card">
              <div className="cms-card-head">
                <div>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <LayoutDashboard size={20} color="#6546C7" /> Live Platform &amp; CMS Summary
                  </h2>
                  <p>Real-time MongoDB counts (zero static placeholder numbers).</p>
                </div>
                <Activity size={18} color="#6546C7" />
              </div>

              <div className="cms-kpi-strip">
                <div className="cms-kpi"><span>Total Users</span><strong>{liveStats ? liveStats.totalUsers : '—'}</strong></div>
                <div className="cms-kpi"><span>Active Users</span><strong>{liveStats ? liveStats.activeUsers : '—'}</strong></div>
                <div className="cms-kpi"><span>Stocks</span><strong>{liveStats ? liveStats.totalStocks : '—'}</strong></div>
                <div className="cms-kpi"><span>Transactions</span><strong>{liveStats ? liveStats.totalTransactions : '—'}</strong></div>
                <div className="cms-kpi"><span>Published Pages</span><strong>{cmsOverview ? `${cmsOverview.counts.pagesPublished}/${cmsOverview.counts.pagesTotal}` : '—'}</strong></div>
                <div className="cms-kpi"><span>Published Posts</span><strong>{cmsOverview ? cmsOverview.counts.postsPublished : '—'}</strong></div>
                <div className="cms-kpi"><span>Open Jobs</span><strong>{cmsOverview ? cmsOverview.counts.jobsOpen : '—'}</strong></div>
                <div className="cms-kpi"><span>New Inquiries</span><strong>{cmsOverview ? cmsOverview.counts.inquiriesNew : '—'}</strong></div>
                <div className="cms-kpi"><span>Media Assets</span><strong>{cmsOverview ? cmsOverview.counts.mediaTotal : '—'}</strong></div>
              </div>
            </div>

            <AdminAnalyticsPanel />
          </>
        )}

        {activeTab === 'pages' && <CmsPagesManager token={token} />}

        {activeTab === 'blog' && (
          <CmsCollectionManager
            token={token}
            title="Blog / Insights"
            subtitle="Create and publish Markdown articles for /blog."
            endpoint="posts"
            listKey="posts"
            primaryField="title"
            secondaryField="category"
            emptyDefaults={{ title: '', slug: '', excerpt: '', contentMarkdown: '', coverImageUrl: '', category: 'Insights', tags: '', authorName: 'INVESQORA Team', readTimeMinutes: 4, status: 'draft' }}
            fields={[
              { name: 'title', label: 'Article Title', required: true },
              { name: 'slug', label: 'Slug (optional — auto-generated from title)' },
              { name: 'category', label: 'Category', placeholder: 'Insights / Guides / Updates' },
              { name: 'authorName', label: 'Author Name' },
              { name: 'readTimeMinutes', label: 'Read Time (minutes)', type: 'number' },
              { name: 'coverImageUrl', label: 'Cover Image URL (HTTPS)', type: 'url' },
              { name: 'excerpt', label: 'Short Excerpt', type: 'textarea' },
              { name: 'contentMarkdown', label: 'Article Body (Markdown)', type: 'textarea', required: true },
              { name: 'tags', label: 'Tags (comma-separated)', type: 'csv' },
              { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
            ]}
          />
        )}

        {activeTab === 'careers' && (
          <CmsCollectionManager
            token={token}
            title="Careers"
            subtitle="Manage open, closed, or draft job postings for /careers."
            endpoint="careers"
            listKey="jobs"
            primaryField="title"
            secondaryField="department"
            statusOptions={['draft', 'open', 'closed']}
            emptyDefaults={{ title: '', department: 'Engineering', location: 'Remote / India', employmentType: 'Full-time', experienceLevel: '', summary: '', responsibilities: '', requirements: '', applyEmail: '', applyUrl: '', status: 'draft' }}
            fields={[
              { name: 'title', label: 'Job Title', required: true },
              { name: 'department', label: 'Department' },
              { name: 'location', label: 'Location' },
              { name: 'employmentType', label: 'Employment Type', type: 'select', options: ['Full-time', 'Part-time', 'Internship', 'Contract'] },
              { name: 'experienceLevel', label: 'Experience Level' },
              { name: 'summary', label: 'Summary', type: 'textarea' },
              { name: 'responsibilities', label: 'Responsibilities (one per line)', type: 'lines' },
              { name: 'requirements', label: 'Requirements (one per line)', type: 'lines' },
              { name: 'applyEmail', label: 'Apply Email', type: 'email' },
              { name: 'applyUrl', label: 'External Apply URL (HTTPS)', type: 'url' },
              { name: 'status', label: 'Status', type: 'select', options: ['draft', 'open', 'closed'] },
            ]}
          />
        )}

        {activeTab === 'partners' && (
          <CmsCollectionManager
            token={token}
            title="Clients / Partners"
            subtitle="Publish only real, verified client or partner organizations."
            endpoint="partners"
            listKey="partners"
            primaryField="name"
            secondaryField="category"
            emptyDefaults={{ name: '', logoUrl: '', websiteUrl: '', category: 'Partner', description: '', displayOrder: 0, status: 'draft' }}
            fields={[
              { name: 'name', label: 'Organization Name', required: true },
              { name: 'category', label: 'Category', placeholder: 'Partner / Client / Technology' },
              { name: 'logoUrl', label: 'Logo Image URL (HTTPS)', type: 'url' },
              { name: 'websiteUrl', label: 'Website URL (HTTPS)', type: 'url' },
              { name: 'description', label: 'Description', type: 'textarea' },
              { name: 'displayOrder', label: 'Display Order', type: 'number' },
              { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
            ]}
          />
        )}

        {activeTab === 'testimonials' && (
          <CmsCollectionManager
            token={token}
            title="Testimonials / Reviews"
            subtitle="Publish only genuine verified user reviews (zero fabricated quotes)."
            endpoint="testimonials"
            listKey="testimonials"
            primaryField="authorName"
            secondaryField="quote"
            emptyDefaults={{ authorName: '', roleOrCompany: '', quote: '', rating: 5, avatarUrl: '', isVerified: false, displayOrder: 0, status: 'draft' }}
            fields={[
              { name: 'authorName', label: 'Author Name', required: true },
              { name: 'roleOrCompany', label: 'Role / Organization' },
              { name: 'quote', label: 'Verified Quote', type: 'textarea', required: true },
              { name: 'rating', label: 'Rating (1–5)', type: 'number' },
              { name: 'avatarUrl', label: 'Avatar URL (HTTPS)', type: 'url' },
              { name: 'isVerified', label: 'Verified Review', type: 'checkbox' },
              { name: 'displayOrder', label: 'Display Order', type: 'number' },
              { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
            ]}
          />
        )}

        {activeTab === 'faqs' && (
          <CmsCollectionManager
            token={token}
            title="FAQs"
            subtitle="Manage categorized frequently asked questions for /faqs."
            endpoint="faqs"
            listKey="faqs"
            primaryField="question"
            secondaryField="category"
            categoryField="category"
            emptyDefaults={{ question: '', answer: '', category: 'General', displayOrder: 0, status: 'draft' }}
            fields={[
              { name: 'question', label: 'Question', required: true },
              { name: 'answer', label: 'Answer', type: 'textarea', required: true },
              { name: 'category', label: 'Category', placeholder: 'General / Account / AI Assistant / Security' },
              { name: 'displayOrder', label: 'Display Order', type: 'number' },
              { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
            ]}
          />
        )}

        {activeTab === 'inquiries' && <CmsInquiriesManager token={token} />}
        {activeTab === 'media' && <CmsMediaLibrary token={token} />}
        {activeTab === 'settings' && <CmsSiteSettings token={token} />}
        {activeTab === 'users' && <ManageUsers />}
        {activeTab === 'stocks' && <ManageStocks />}
        {activeTab === 'transactions' && <ManageTransactions />}
      </div>
    </div>
  );
}

export default AdminDashboard;
