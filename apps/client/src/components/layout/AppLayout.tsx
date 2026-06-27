import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { BottomBar } from './BottomBar';
import { NotificationProvider } from '../features/NotificationProvider';
import { ToastStack } from '../ui/ToastStack';

export function AppLayout() {
  return (
    <NotificationProvider>
      <div className="min-h-screen bg-surface-alt flex">
        {/* Desktop Left Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col lg:pl-60 min-h-screen pb-16 lg:pb-0">
          {/* Top navigation/context bar */}
          <Navbar />

          {/* Page Content Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Outlet />
          </main>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <BottomBar />

        {/* Real-time Toast Popups stack */}
        <ToastStack />
      </div>
    </NotificationProvider>
  );
}
