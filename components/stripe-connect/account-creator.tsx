"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, Loader2, Plus } from 'lucide-react';
import { StripeLogo } from '@/components/stripe-logo';

/**
 * Account Creator Component
 * 
 * Allows users to create new Stripe Connect accounts.
 * This is the first step in building a new business on your platform.
 * 
 * Features:
 * - Simple form for account creation
 * - Real-time validation and error handling
 * - Loading states with user feedback
 * - Success state with next steps
 */

interface ConnectedAccount {
  id: string;
  email: string;
  country: string;
  created: number;
  charges_enabled: boolean;
  details_submitted: boolean;
  requirements: {
    currently_due: string[];
    past_due: string[];
  };
}

interface AccountCreatorProps {
  onAccountCreated: (account: ConnectedAccount) => void;
  className?: string;
}

export function AccountCreator({ onAccountCreated, className }: AccountCreatorProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string>('');
  const [formData, setFormData] = useState({
    email: '',
    country: 'US',
    businessName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError('');

    try {
      const response = await fetch('/api/stripe/connect/accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create account');
      }

      if (data.success) {
        onAccountCreated(data.account);
        // Reset form
        setFormData({ email: '', country: 'US', businessName: '' });
      } else {
        throw new Error(data.message || 'Account creation failed');
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Account creation error:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  return (
    <div className={`bg-card rounded-lg border border-border p-6 shadow-sm ${className || ''}`}>
      <div className=\"flex items-center space-x-3 mb-6\">
        <div className=\"p-2 bg-muted rounded-lg\">
          <StripeLogo className=\"text-foreground\" size={24} />
        </div>
        <div>
          <h3 className=\"font-semibold text-card-foreground\">Create New Business</h3>
          <p className=\"text-sm text-muted-foreground\">Set up a new connected account to accept payments</p>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className=\"mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start space-x-2\">
          <AlertCircle className=\"h-4 w-4 text-destructive mt-0.5 flex-shrink-0\" />
          <div>
            <p className=\"text-sm text-destructive font-medium\">Account Creation Failed</p>
            <p className=\"text-xs text-destructive/80 mt-1\">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className=\"space-y-4\">
        {/* Business Name */}
        <div>
          <label htmlFor=\"businessName\" className=\"block text-sm font-medium text-card-foreground mb-1\">
            Business Name *
          </label>
          <input
            id=\"businessName\"
            type=\"text\"
            required
            value={formData.businessName}
            onChange={(e) => handleInputChange('businessName', e.target.value)}
            disabled={isCreating}
            placeholder=\"e.g., My Online Store\"
            className=\"w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed\"
          />
          <p className=\"text-xs text-muted-foreground mt-1\">
            This will appear on customer receipts and in your Stripe dashboard
          </p>
        </div>

        {/* Email */}
        <div>
          <label htmlFor=\"email\" className=\"block text-sm font-medium text-card-foreground mb-1\">
            Business Email *
          </label>
          <input
            id=\"email\"
            type=\"email\"
            required
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            disabled={isCreating}
            placeholder=\"business@example.com\"
            className=\"w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed\"
          />
        </div>

        {/* Country */}
        <div>
          <label htmlFor=\"country\" className=\"block text-sm font-medium text-card-foreground mb-1\">
            Country *
          </label>
          <select
            id=\"country\"
            required
            value={formData.country}
            onChange={(e) => handleInputChange('country', e.target.value)}
            disabled={isCreating}
            className=\"w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed\"
          >
            <option value=\"US\">United States</option>
            <option value=\"CA\">Canada</option>
            <option value=\"GB\">United Kingdom</option>
            <option value=\"AU\">Australia</option>
            <option value=\"DE\">Germany</option>
            <option value=\"FR\">France</option>
            {/* Add more countries as needed */}
          </select>
          <p className=\"text-xs text-muted-foreground mt-1\">
            Must match where your business is legally registered
          </p>
        </div>

        {/* Submit Button */}
        <Button 
          type=\"submit\" 
          disabled={isCreating || !formData.businessName.trim() || !formData.email.trim()}
          className=\"w-full\"
        >
          {isCreating ? (
            <>
              <Loader2 className=\"h-4 w-4 animate-spin mr-2\" />
              Creating Account...
            </>
          ) : (
            <>
              <Plus className=\"h-4 w-4 mr-2\" />
              Create Connected Account
            </>
          )}
        </Button>

        {/* Info Box */}
        <div className=\"mt-4 p-3 bg-muted/50 rounded-lg border border-border\">
          <div className=\"flex items-start space-x-2\">
            <CheckCircle className=\"h-4 w-4 text-green-600 mt-0.5 flex-shrink-0\" />
            <div className=\"text-xs text-muted-foreground\">
              <p className=\"font-medium text-foreground mb-1\">What happens next:</p>
              <ul className=\"space-y-1\">
                <li>• Account created with full Stripe dashboard access</li>
                <li>• You'll complete onboarding to start accepting payments</li>
                <li>• Create products and start selling immediately after setup</li>
                <li>• All transaction data available for AI analysis</li>
              </ul>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}