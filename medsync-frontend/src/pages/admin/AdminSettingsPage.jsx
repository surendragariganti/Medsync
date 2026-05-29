import Layout from '../../components/layout/Layout';
import { adminSidebar } from './AdminDashboard';

const SETTINGS = [
  {
    section: 'External Services',
    items: [
      { label: 'Email (SendGrid)', value: 'Mock mode — logs to console', status: 'mock' },
      { label: 'AI Diet (OpenAI)', value: 'Mock mode — keyword-based', status: 'mock' },
      { label: 'PDF Storage (AWS S3)', value: 'Mock mode — local uploads/', status: 'mock' },
    ],
  },
  {
    section: 'System',
    items: [
      { label: 'API Gateway', value: 'http://localhost:8080', status: 'live' },
      { label: 'JWT Expiry', value: '24 hours', status: 'live' },
      { label: 'Database', value: 'PostgreSQL — medsync_db', status: 'live' },
    ],
  },
  {
    section: 'Enable Real Services',
    items: [
      { label: 'SendGrid', value: 'Set sendgrid.enabled=true in notification-service/application.properties', status: 'info' },
      { label: 'OpenAI', value: 'Set ai.enabled=true in storage-service/application.properties', status: 'info' },
      { label: 'AWS S3', value: 'Implement StorageService.savePdf() with S3 SDK', status: 'info' },
    ],
  },
];

const statusStyle = {
  live:  'badge-success',
  mock:  'badge-navy',
  info:  'badge-info',
};

export default function AdminSettingsPage() {
  return (
    <Layout sidebarItems={adminSidebar}>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-n800 tracking-tight">Settings</h1>
        <p className="text-sm text-n500 mt-0.5">System configuration overview</p>
      </div>

      <div className="flex flex-col gap-4">
        {SETTINGS.map((group) => (
          <div key={group.section} className="card mb-0">
            <div className="card-title mb-4">{group.section}</div>
            <div className="flex flex-col gap-3">
              {group.items.map((item) => (
                <div key={item.label} className="flex items-start justify-between py-2.5 border-b border-n100 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-n800">{item.label}</div>
                    <div className="text-xs text-n500 mt-0.5 max-w-lg">{item.value}</div>
                  </div>
                  <span className={`badge ${statusStyle[item.status]} ml-4 flex-shrink-0`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
