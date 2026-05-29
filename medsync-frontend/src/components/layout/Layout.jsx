import Topbar from './Topbar';
import Sidebar from './Sidebar';

export default function Layout({ sidebarItems, children }) {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Topbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar items={sidebarItems} />
        <main className="flex-1 overflow-y-auto bg-n50 p-6 pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}
