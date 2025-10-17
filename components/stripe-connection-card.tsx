"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle, ExternalLink, AlertCircle, Loader2 } from 'lucide-react';
import { StripeLogo } from '@/components/stripe-logo';

interface StripeConnection {
  stripeAccountId: string;
  livemode: boolean;
  connectedAt: string;
  lastUsedAt: string;
  isActive: boolean;
}

interface ConnectionStatus {
  connected: boolean;
  connection: StripeConnection | null;
}

export function StripeConnectionCard() {
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    fetchConnectionStatus();
  }, []);

  const fetchConnectionStatus = async () => {
    try {
      const response = await fetch('/api/stripe/status');
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      console.error('Failed to fetch connection status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const response = await fetch('/api/stripe/connect');
      const data = await response.json();
      
      if (data.success) {
        // Redirect to Stripe OAuth
        window.location.href = data.oauthUrl;
      } else {
        console.error('Failed to create OAuth URL');
      }
    } catch (error) {
      console.error('Connection error:', error);
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your Stripe account?')) {
      return;
    }

    try {
      const response = await fetch('/api/stripe/disconnect', {
        method: 'POST',
      });
      
      if (response.ok) {
        setStatus({ connected: false, connection: null });
      }
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <StripeLogo className="text-card-foreground" size={20} />
          <span>Stripe Connection</span>
        </CardTitle>
        <CardDescription>
          Connect your Stripe account to analyze your revenue data with AI
        </CardDescription>
      </CardHeader>
      <CardContent>
        {status?.connected ? (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Connected to Stripe</span>
            </div>
            
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Account ID:</span>
                <span className="font-mono">{status.connection?.stripeAccountId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Mode:</span>
                <span className={`font-medium ${status.connection?.livemode ? 'text-green-600' : 'text-yellow-600'}`}>
                  {status.connection?.livemode ? 'Live' : 'Test'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Connected:</span>
                <span>{new Date(status.connection?.connectedAt || '').toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleDisconnect}
              >
                Disconnect
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                asChild
              >
                <a 
                  href={`https://dashboard.stripe.com/${status.connection?.stripeAccountId}/dashboard`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1"
                >
                  <span>View in Stripe</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-yellow-600">
              <AlertCircle className="h-5 w-5" />
              <span>No Stripe account connected</span>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Connect your Stripe account to start asking questions about your revenue, 
              customers, subscriptions, and more.
            </p>
            
            <Button 
              onClick={handleConnect}
              disabled={connecting}
              className="w-full"
            >
              {connecting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Connecting...
                </>
              ) : (
                'Connect Stripe Account'
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Add missing Card components
function Card({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`bg-card rounded-lg border border-border shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="p-6 pb-4">{children}</div>;
}

function CardTitle({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return <h3 className={`text-lg font-semibold text-card-foreground ${className}`}>{children}</h3>;
}

function CardDescription({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground mt-1">{children}</p>;
}

function CardContent({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return <div className={`px-6 pb-6 ${className}`}>{children}</div>;
}