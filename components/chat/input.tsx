"use client";

import { useState, useRef, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Send, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function ChatInput({ 
  onSend, 
  isLoading = false, 
  placeholder = "Ask anything about your revenue data...",
  className,
  disabled = false
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (message.trim() && !isLoading && !disabled) {
      onSend(message.trim());
      setMessage('');
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !disabled) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  return (
    <div className={cn('border-t border-border bg-background p-4', className)}>
      <div className="max-w-4xl mx-auto">
        <div className={cn(
          "relative flex items-end gap-3 rounded-xl border p-3 transition-colors",
          disabled 
            ? "bg-muted/50 border-border opacity-50" 
            : "bg-muted border-border"
        )}>
          {/* Deep Research Toggle */}
          <Button
            variant="ghost"
            size="sm"
            className="flex-shrink-0 text-muted-foreground hover:text-foreground h-8 w-8 p-0"
            title="Deep Research"
          >
            <Sparkles className="h-4 w-4" />
          </Button>

          {/* Message Input */}
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={isLoading || disabled}
              className="w-full resize-none border-0 bg-transparent text-foreground placeholder-muted-foreground focus:outline-none focus:ring-0 text-sm leading-6 max-h-[120px]"
              rows={1}
            />
          </div>

          {/* Send Button */}
          <Button
            onClick={handleSend}
            disabled={!message.trim() || isLoading || disabled}
            size="sm"
            className="flex-shrink-0 h-8 w-8 p-0"
          >
            {isLoading ? (
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Example Prompts */}
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            "What's my MRR this month?",
            "Who are my top customers?",
            "Show failed payments",
            "Revenue trends"
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => !disabled && setMessage(prompt)}
              className={cn(
                "text-xs px-3 py-1 bg-background border border-border rounded-full transition-colors",
                disabled 
                  ? "text-muted-foreground cursor-not-allowed opacity-50" 
                  : "text-muted-foreground hover:text-foreground hover:border-accent-foreground cursor-pointer"
              )}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}