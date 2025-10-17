"use client";

import { Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  className?: string;
}

export function Message({ role, content, timestamp, className }: MessageProps) {
  const isUser = role === 'user';
  
  return (
    <div className={cn('group relative flex gap-4 px-6 py-4', className)}>
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium',
        isUser ? 'bg-primary' : 'bg-foreground'
      )}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-foreground">
            {isUser ? 'You' : 'QueryHub AI'}
          </span>
          {timestamp && (
            <span className="text-xs text-muted-foreground">
              {timestamp.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
          )}
        </div>
        
        <div className={cn(
          'prose prose-sm max-w-none',
          isUser 
            ? 'text-foreground' 
            : 'text-foreground'
        )}>
          {/* Simple text rendering - can be enhanced with markdown later */}
          <p className="whitespace-pre-wrap">{content}</p>
        </div>

        {/* AI Response Actions */}
        {!isUser && (
          <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Copy
            </button>
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Regenerate
            </button>
          </div>
        )}
      </div>
    </div>
  );
}