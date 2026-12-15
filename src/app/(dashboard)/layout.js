import { Sidebar } from '@/components/layout/Sidebar';
import { AuthGuard } from '@/features/auth/components/AuthGuard';

export default function DashboardLayout({ children }) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
        <Sidebar mode="dashboard" />
        <main className="flex-1 min-w-0">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">{children}</div>
        </main>
      </div>
    </AuthGuard>
  );
}
