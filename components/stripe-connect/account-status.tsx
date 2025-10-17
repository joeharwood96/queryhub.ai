"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  ExternalLink, 
  Loader2,
  Settings,
  XCircle 
} from 'lucide-react';
import { StripeLogo } from '@/components/stripe-logo';

/**
 * Account Status Component
 * 
 * Displays the current status of a Stripe Connect account and provides
 * onboarding actions when needed. Shows:
 * - Onboarding completion status
 * - Payment processing capability
 * - Required actions and pending requirements
 * - Onboarding button with loading states
 */

interface ConnectedAccount {
  id: string;
  email: string;
  country: string;
  created: number;
  business_profile?: {
    name?: string;
  };
  charges_enabled: boolean;
  details_submitted: boolean;
  payouts_enabled: boolean;
  requirements: {
    currently_due: string[];
    eventually_due: string[];
    past_due: string[];
    pending_verification: string[];
  };
  status: {
    canAcceptPayments: boolean;
    onboardingComplete: boolean;
    requiresAction: boolean;
    pendingRequirements: string[];
  };
}

interface AccountStatusProps {
  accountId: string;
  onAccountUpdated?: (account: ConnectedAccount) => void;
  className?: string;
}

export function AccountStatus({ accountId, onAccountUpdated, className }: AccountStatusProps) {
  const [account, setAccount] = useState<ConnectedAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboarding, setOnboarding] = useState(false);
  const [error, setError] = useState<string>('');

  // Load account status on mount and when accountId changes
  useEffect(() => {
    if (accountId) {
      fetchAccountStatus();
    }
  }, [accountId]);

  const fetchAccountStatus = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`/api/stripe/connect/accounts/${accountId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch account status');
      }

      if (data.success) {
        setAccount(data.account);
        onAccountUpdated?.(data.account);
      } else {
        throw new Error(data.message || 'Failed to load account');
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load account';
      setError(errorMessage);
      console.error('Account status error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOnboarding = async () => {
    if (!account) return;

    try {
      setOnboarding(true);
      setError('');

      // Create onboarding link
      const response = await fetch(`/api/stripe/connect/accounts/${account.id}/onboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          returnUrl: `${window.location.origin}/integrations/stripe/connect?account=${account.id}&onboarding=complete`,
          refreshUrl: `${window.location.origin}/integrations/stripe/connect?account=${account.id}&onboarding=refresh`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create onboarding link');
      }

      if (data.success) {
        // Redirect to Stripe's onboarding flow
        window.location.href = data.onboardingUrl;
      } else {
        throw new Error(data.message || 'Onboarding failed');
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Onboarding failed';
      setError(errorMessage);
      console.error('Onboarding error:', err);
      setOnboarding(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className={`bg-card rounded-lg border border-border p-6 shadow-sm ${className || ''}`}>
        <div className=\"flex items-center space-x-3 mb-4\">
          <div className=\"p-2 bg-muted rounded-lg\">
            <StripeLogo className=\"text-foreground\" size={24} />
          </div>
          <div>
            <h3 className=\"font-semibold text-card-foreground\">Account Status</h3>
            <p className=\"text-sm text-muted-foreground\">Loading account information...</p>
          </div>
        </div>
        <div className=\"flex items-center justify-center py-8\">
          <Loader2 className=\"h-6 w-6 animate-spin text-muted-foreground\" />
        </div>
      </div>
    );
  }

  // Error state
  if (error && !account) {
    return (
      <div className={`bg-card rounded-lg border border-border p-6 shadow-sm ${className || ''}`}>
        <div className=\"flex items-center space-x-3 mb-4\">
          <div className=\"p-2 bg-muted rounded-lg\">
            <StripeLogo className=\"text-foreground\" size={24} />
          </div>
          <div>
            <h3 className=\"font-semibold text-card-foreground\">Account Status</h3>
            <p className=\"text-sm text-muted-foreground\">Failed to load account</p>
          </div>
        </div>
        <div className=\"p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start space-x-2 mb-4\">
          <XCircle className=\"h-4 w-4 text-destructive mt-0.5 flex-shrink-0\" />
          <div>
            <p className=\"text-sm text-destructive font-medium\">Error Loading Account</p>
            <p className=\"text-xs text-destructive/80 mt-1\">{error}</p>
          </div>
        </div>
        <Button onClick={fetchAccountStatus} variant=\"outline\" className=\"w-full\">
          Try Again
        </Button>
      </div>
    );
  }

  if (!account) return null;

  // Determine overall status
  const getStatusInfo = () => {
    if (account.status.onboardingComplete && account.status.canAcceptPayments) {
      return {
        icon: CheckCircle,
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        status: 'Active',
        message: 'Ready to accept payments'
      };
    } else if (account.status.requiresAction) {
      return {
        icon: AlertCircle,
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        status: 'Action Required',
        message: 'Complete onboarding to start accepting payments'
      };
    } else {
      return {
        icon: Clock,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        status: 'Pending',
        message: 'Onboarding in progress'
      };
    }
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  return (
    <div className={`bg-card rounded-lg border border-border p-6 shadow-sm ${className || ''}`}>
      {/* Header */}
      <div className=\"flex items-center justify-between mb-6\">
        <div className=\"flex items-center space-x-3\">
          <div className=\"p-2 bg-muted rounded-lg\">
            <StripeLogo className=\"text-foreground\" size={24} />
          </div>
          <div>
            <h3 className=\"font-semibold text-card-foreground\">
              {account.business_profile?.name || 'Connected Account'}
            </h3>
            <p className=\"text-sm text-muted-foreground\">{account.email}</p>
          </div>
        </div>
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${statusInfo.bgColor} ${statusInfo.borderColor} border`}>
          <StatusIcon className={`h-4 w-4 ${statusInfo.color}`} />
          <span className={`text-sm font-medium ${statusInfo.color}`}>
            {statusInfo.status}
          </span>
        </div>
      </div>

      {/* Status Message */}
      <div className=\"mb-6\">
        <p className=\"text-sm text-muted-foreground\">{statusInfo.message}</p>
      </div>

      {/* Capabilities Grid */}
      <div className=\"grid grid-cols-2 gap-4 mb-6\">
        <div className=\"flex items-center space-x-2\">
          {account.charges_enabled ? (
            <CheckCircle className=\"h-4 w-4 text-green-600\" />
          ) : (
            <XCircle className=\"h-4 w-4 text-red-500\" />
          )}
          <span className=\"text-sm text-card-foreground\">Accept Payments</span>
        </div>
        <div className=\"flex items-center space-x-2\">
          {account.payouts_enabled ? (
            <CheckCircle className=\"h-4 w-4 text-green-600\" />
          ) : (
            <XCircle className=\"h-4 w-4 text-red-500\" />
          )}
          <span className=\"text-sm text-card-foreground\">Receive Payouts</span>
        </div>
        <div className=\"flex items-center space-x-2\">
          {account.details_submitted ? (
            <CheckCircle className=\"h-4 w-4 text-green-600\" />
          ) : (
            <Clock className=\"h-4 w-4 text-yellow-600\" />
          )}
          <span className=\"text-sm text-card-foreground\">Onboarding Complete</span>
        </div>
        <div className=\"flex items-center space-x-2\">
          {account.requirements.currently_due.length === 0 ? (
            <CheckCircle className=\"h-4 w-4 text-green-600\" />
          ) : (
            <AlertCircle className=\"h-4 w-4 text-yellow-600\" />
          )}
          <span className=\"text-sm text-card-foreground\">All Requirements Met</span>
        </div>
      </div>

      {/* Requirements */}
      {account.status.requiresAction && account.status.pendingRequirements.length > 0 && (
        <div className=\"mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg\">
          <div className=\"flex items-start space-x-2\">
            <AlertCircle className=\"h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0\" />
            <div>
              <p className=\"text-sm font-medium text-yellow-800\">Action Required</p>
              <p className=\"text-xs text-yellow-700 mt-1\">
                Complete these requirements to start accepting payments:
              </p>
              <ul className=\"text-xs text-yellow-700 mt-2 ml-4 list-disc\">
                {account.status.pendingRequirements.map((req, index) => (
                  <li key={index}>{req.replace(/_/g, ' ').replace(/\\b\\w/g, l => l.toUpperCase())}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className=\"mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start space-x-2\">
          <XCircle className=\"h-4 w-4 text-destructive mt-0.5 flex-shrink-0\" />
          <div>
            <p className=\"text-sm text-destructive font-medium\">Error</p>
            <p className=\"text-xs text-destructive/80 mt-1\">{error}</p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className=\"flex space-x-3\">
        {account.status.requiresAction ? (
          <Button 
            onClick={handleOnboarding}
            disabled={onboarding}
            className=\"flex-1\"
          >
            {onboarding ? (
              <>
                <Loader2 className=\"h-4 w-4 animate-spin mr-2\" />
                Opening Onboarding...
              </>
            ) : (
              <>
                <Settings className=\"h-4 w-4 mr-2\" />
                Complete Onboarding
              </>
            )}
          </Button>
        ) : (
          <Button 
            onClick={fetchAccountStatus}
            variant=\"outline\"
            className=\"flex-1\"
          >
            Refresh Status
          </Button>
        )}
        
        <Button
          variant=\"outline\"
          onClick={() => window.open(`https://dashboard.stripe.com/${account.id}`, '_blank')}
          className=\"flex items-center space-x-1\"
        >
          <span>Dashboard</span>
          <ExternalLink className=\"h-3 w-3\" />
        </Button>
      </div>

      {/* Account Info */}
      <div className=\"mt-6 pt-4 border-t border-border\">
        <div className=\"grid grid-cols-2 gap-4 text-xs text-muted-foreground\">
          <div>
            <span className=\"font-medium\">Account ID:</span>
            <br />
            <code className=\"bg-muted px-1 py-0.5 rounded\">{account.id}</code>
          </div>
          <div>
            <span className=\"font-medium\">Created:</span>
            <br />
            {new Date(account.created * 1000).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}