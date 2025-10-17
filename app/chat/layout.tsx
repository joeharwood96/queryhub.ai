import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/chat/sidebar';
import { ThemeSwitcher } from '@/components/theme-switcher';

export default async function ChatLayout({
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
      <div className="flex-1 flex flex-col bg-background relative">
        {/* Absolute Theme Switcher */}
        <div className="absolute top-4 right-4 z-10">
          <ThemeSwitcher />
        </div>
        {children}
      </div>
    </div>
  );
}