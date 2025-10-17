import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AlertCircle, Clock } from 'lucide-react';
import { StripeLogo } from '@/components/stripe-logo';
import { GoogleAnalyticsLogo } from '@/components/google-analytics-logo';

export default function IntegrationsPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Integrations</h1>
        <p className="text-muted-foreground mt-2">
          Connect your business tools to unlock AI-powered insights
        </p>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Stripe Integration */}
        <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-muted rounded-lg">
                <StripeLogo className="text-foreground" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-card-foreground">Stripe</h3>
                <p className="text-sm text-muted-foreground">Payment processing</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-yellow-600">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Not connected</span>
            </div>
          </div>
          
          <p className="text-muted-foreground text-sm mb-4">
            Connect your Stripe account to analyze revenue and payment data with AI.
          </p>

          <Button asChild className="w-full">
            <Link href="/integrations/stripe">
              Connect Stripe
            </Link>
          </Button>
        </div>

        {/* Google Analytics Integration */}
        <div className="bg-card rounded-lg border border-border p-6 shadow-sm opacity-60">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-muted rounded-lg">
                <GoogleAnalyticsLogo className="text-foreground" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-card-foreground">Google Analytics</h3>
                <p className="text-sm text-muted-foreground">Web analytics and insights</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">Coming Soon</span>
            </div>
          </div>
          
          <p className="text-muted-foreground text-sm mb-4">
            Analyze website traffic, user behavior, and conversion metrics with AI-powered insights.
          </p>

          <Button disabled className="w-full">
            Coming Soon
          </Button>
        </div>
      </div>
    </div>
  );
}