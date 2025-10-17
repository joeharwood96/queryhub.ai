"use client";

import { useState } from 'react';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { Logo } from '@/components/ui/logo';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  MessageSquare, 
  Settings, 
  CreditCard,
  ChevronLeft,
  ChevronRight 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // TODO: Replace with real chat sessions from database
  const chatHistory: any[] = [];

  return (
    <div className={cn(
      'h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300',
      isCollapsed ? 'w-16' : 'w-80',
      className
    )}>
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className={cn(
          "flex items-center",
          isCollapsed ? "justify-center" : "justify-between"
        )}>
          {!isCollapsed && <Logo size="sm" />}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8 p-0 flex-shrink-0"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <Button asChild className={cn(
          "w-full",
          isCollapsed ? "justify-center px-0" : "justify-start"
        )}>
          <Link href="/chat" className={cn(
            "flex items-center",
            isCollapsed ? "justify-center" : "space-x-2"
          )}>
            <Plus className="h-4 w-4 flex-shrink-0" />
            {!isCollapsed && <span>New Chat</span>}
          </Link>
        </Button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto">
        {!isCollapsed && (
          <div className="px-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Chats</h3>
            {chatHistory.length > 0 ? (
              <div className="space-y-2">
                {chatHistory.map((chat) => (
                  <Link
                    key={chat.id}
                    href={`/chat/${chat.id}`}
                    className="block p-3 rounded-lg hover:bg-sidebar-accent transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-sidebar-foreground truncate">
                          {chat.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate mt-1">
                          {chat.preview}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No recent chats</p>
                <p className="text-xs text-muted-foreground mt-1">Start a conversation to see your chat history</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="border-t border-sidebar-border p-4 space-y-2">
        <Link
          href="/integrations"
          className={cn(
            'flex items-center rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors',
            isCollapsed ? 'justify-center px-3 py-3' : 'space-x-3 px-3 py-2'
          )}
        >
          <Settings className="h-4 w-4 flex-shrink-0" />
          {!isCollapsed && <span>Integrations</span>}
        </Link>
      </div>


      {/* User Menu */}
      <div className="border-t border-sidebar-border p-4">
        <div className={cn('flex items-center', isCollapsed ? 'justify-center' : 'space-x-3')}>
          <UserButton afterSignOutUrl="/" />
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground">Account</p>
              <p className="text-xs text-muted-foreground">Manage settings</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}