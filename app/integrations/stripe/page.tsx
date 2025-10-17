import { StripeConnectionCard } from '@/components/stripe-connection-card-temp';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { StripeLogo } from '@/components/stripe-logo';

export default function StripeIntegrationPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-4 mb-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/integrations" className="flex items-center space-x-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Integrations</span>
            </Link>
          </Button>
        </div>
        
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-muted rounded-lg">
            <StripeLogo className="text-foreground" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Stripe Integration</h1>
            <p className="text-muted-foreground">Connect your Stripe account to unlock revenue insights</p>
          </div>
        </div>
      </div>

      {/* Connection Status */}
      <div className="max-w-2xl">
        <StripeConnectionCard />
      </div>

      {/* Get Started */}
      <div className="bg-muted rounded-lg p-6">
        <h3 className="font-semibold text-foreground mb-2">Ready to get started?</h3>
        <p className="text-muted-foreground text-sm mb-4">
          Once connected, you can ask questions about your revenue, customers, and payments directly in the chat.
        </p>
        <Button asChild>
          <Link href="/chat">
            Start Asking Questions →
          </Link>
        </Button>
      </div>
    </div>
  );
}