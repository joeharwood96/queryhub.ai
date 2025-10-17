import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/chat/sidebar';
import { ThemeSwitcher } from '@/components/theme-switcher';

export default async function IntegrationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/');
  }

  return (
    <div className="h-screen flex">
      <Sidebar />
      <div className="flex-1 overflow-y-auto bg-background relative">
        {/* Absolute Theme Switcher */}
        <div className="absolute top-4 right-4 z-10">
          <ThemeSwitcher />
        </div>
        <div className="max-w-4xl mx-auto p-8">
          {children}
        </div>
      </div>
    </div>
  );
}