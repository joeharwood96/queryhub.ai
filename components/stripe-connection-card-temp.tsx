"use client";

import { Button } from '@/components/ui/button';
import { AlertCircle, CreditCard } from 'lucide-react';

// Temporary component that doesn't use the database
export function StripeConnectionCard() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-6 pb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
          <CreditCard className="h-5 w-5" />
          <span>Stripe Connection</span>
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Connect your Stripe account to analyze your revenue data with AI
        </p>
      </div>
      <div className="px-6 pb-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-yellow-600">
            <AlertCircle className="h-5 w-5" />
            <span>No Stripe account connected</span>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 font-medium text-sm">
              🚧 Demo Mode - Database setup required
            </p>
            <p className="text-blue-600 text-sm mt-1">
              To connect your Stripe account, you need to:
            </p>
            <ul className="text-blue-600 text-sm mt-2 space-y-1 ml-4">
              <li>1. Set up your Neon database</li>
              <li>2. Add your Stripe OAuth keys</li>
              <li>3. Run database migrations</li>
            </ul>
          </div>
          
          <p className="text-sm text-gray-600">
            Once configured, you'll be able to connect your Stripe account and start 
            asking questions about your revenue, customers, subscriptions, and more.
          </p>
          
          <Button 
            disabled
            className="w-full"
          >
            Connect Stripe Account (Setup Required)
          </Button>
        </div>
      </div>
    </div>
  );
}