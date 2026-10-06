import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminHeader } from '@/components/layout/AdminHeader';
import { AdminFeedbackProvider } from '@/components/admin/AdminFeedback';
import { getAdminIdentity } from '@/lib/auth';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const identity = await getAdminIdentity();
  if (!identity) redirect('/admin/login');

  return (
    <AdminFeedbackProvider>
      <div className="min-h-screen bg-[#F8F6EF] text-black flex flex-col md:flex-row antialiased selection:bg-[#FD5392] selection:text-black">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <AdminHeader email={identity.email} />
          <main className="flex-1 p-6 sm:p-10 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </AdminFeedbackProvider>
  );
}
