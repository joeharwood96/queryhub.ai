"use client";

import { useState, useEffect } from "react";
import { Message } from "@/components/chat/message";
import { ChatInput } from "@/components/chat/input";
import { Button } from "@/components/ui/button";
import { AlertCircle, Settings } from "lucide-react";
import Link from "next/link";
import { StripeLogo } from "@/components/stripe-logo";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ConnectionStatus {
  connected: boolean;
  connection: unknown | null;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus | null>(null);
  const [checkingConnection, setCheckingConnection] = useState(true);

  useEffect(() => {
    checkStripeConnection();
  }, []);

  const checkStripeConnection = async () => {
    try {
      const response = await fetch("/api/stripe/status");
      const data = await response.json();
      setConnectionStatus(data);
    } catch (error) {
      console.error("Failed to check Stripe connection:", error);
      setConnectionStatus({ connected: false, connection: null });
    } finally {
      setCheckingConnection(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate AI response (replace with actual API call)
    setTimeout(() => {
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I'd be happy to help you with "${content}". However, I need you to connect your Stripe account first to access your revenue data. You can do this by clicking "Stripe" in the sidebar and following the setup process.\n\nOnce connected, I'll be able to provide detailed insights about your:\n• Monthly recurring revenue\n• Top customers by revenue\n• Payment success/failure rates\n• Subscription metrics\n• And much more!`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 2000);
  };

  // Show loading state while checking connection
  if (checkingConnection) {
    return (
      <div className="flex flex-col h-screen">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-2 border-foreground border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Checking integrations...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show connection required state if not connected
  if (!connectionStatus?.connected) {
    return (
      <div className="flex flex-col h-screen">
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center max-w-2xl">
            <div className="p-4 bg-muted rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
              <StripeLogo className="text-foreground" size={32} />
            </div>

            <h1 className="text-3xl font-bold text-foreground mb-4">
              Connect Stripe to Get Started
            </h1>

            <p className="text-lg text-muted-foreground mb-8">
              To start asking questions about your revenue data, you&apos;ll
              need to connect your Stripe account first. This allows me to
              access your payment data and provide AI-powered insights.
            </p>

            <div className="space-y-4">
              <Button asChild size="lg" className="text-lg px-8 py-4">
                <Link
                  href="/integrations/stripe"
                  className="flex items-center space-x-2"
                >
                  <Settings className="h-5 w-5" />
                  <span>Connect Stripe Account</span>
                </Link>
              </Button>

              <div className="flex items-center justify-center space-x-2 text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">
                  Your data is secure and encrypted
                </span>
              </div>
            </div>

            {/* Preview of what's possible */}
            <div className="mt-12 p-6 bg-card rounded-lg border border-border">
              <h3 className="font-semibold text-card-foreground mb-4">
                What you can ask once connected:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {[
                  "What's my MRR this month?",
                  "Who are my top customers?",
                  "Show me failed payments",
                  "What's my churn rate?",
                  "Revenue trends over time",
                  "Average order value analysis",
                ].map((question) => (
                  <div
                    key={question}
                    className="bg-muted rounded-lg p-3 text-left"
                  >
                    <span className="text-muted-foreground">
                      &quot;{question}&quot;
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          // Welcome Screen
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                What do you want to know?
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Ask me anything about your revenue data. I can help you
                understand your metrics, identify trends, and make data-driven
                decisions.
              </p>

              {/* Example Questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
                {[
                  "What's my revenue this month?",
                  "Who are my top 10 customers?",
                  "Show me subscription cancellations",
                  "What's my average revenue per user?",
                  "How many failed payments this week?",
                  "Which payment method performs best?",
                ].map((question) => (
                  <button
                    key={question}
                    onClick={() => handleSendMessage(question)}
                    className="p-4 text-left bg-muted hover:bg-accent rounded-xl border border-border transition-colors"
                  >
                    <p className="text-sm text-foreground">{question}</p>
                  </button>
                ))}
              </div>

              <div className="mt-8 p-4 bg-muted rounded-lg border border-border">
                <p className="text-sm text-foreground">
                  💡 <strong>Get Started:</strong> Connect your Stripe account
                  in the sidebar to unlock AI-powered revenue insights.
                </p>
              </div>
            </div>
          </div>
        ) : (
          // Message History
          <div className="space-y-0">
            {messages.map((message) => (
              <Message
                key={message.id}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
              />
            ))}
            {isLoading && (
              <Message
                role="assistant"
                content="Analyzing your request..."
                timestamp={new Date()}
                className="opacity-60"
              />
            )}
          </div>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput
        onSend={handleSendMessage}
        isLoading={isLoading}
        disabled={!connectionStatus?.connected}
      />
    </div>
  );
}
