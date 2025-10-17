import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getConnectedAccount } from '@/lib/stripe-connect';

/**
 * GET /api/stripe/connect/accounts/[accountId]
 * 
 * Retrieves the current status and details of a connected account.
 * This is used to check onboarding progress, payment capabilities,
 * and any requirements that need to be fulfilled.
 * 
 * The UI can use this to show:
 * - Whether the account can accept payments
 * - Onboarding completion status  
 * - Any pending requirements
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { accountId: string } }
) {
  try {
    // Authenticate the user
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { 
          error: 'Authentication required',
          message: 'You must be logged in to view account details'
        },
        { status: 401 }
      );
    }

    const { accountId } = params;

    // Validate account ID format (Stripe account IDs start with 'acct_')
    if (!accountId || !accountId.startsWith('acct_')) {
      return NextResponse.json(
        {
          error: 'Invalid account ID',
          message: 'Account ID must be a valid Stripe account identifier'
        },
        { status: 400 }
      );
    }

    // Get account details from Stripe
    const result = await getConnectedAccount(accountId);

    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Account retrieval failed',
          message: result.error,
        },
        { status: 404 }
      );
    }

    const { account, status } = result;

    // Return comprehensive account information for the UI
    return NextResponse.json({
      success: true,
      account: {
        id: account.id,
        email: account.email,
        country: account.country,
        created: account.created,
        business_profile: account.business_profile,
        
        // Key status indicators
        charges_enabled: account.charges_enabled,
        details_submitted: account.details_submitted,
        payouts_enabled: account.payouts_enabled,
        
        // Onboarding requirements
        requirements: {
          currently_due: account.requirements?.currently_due || [],
          eventually_due: account.requirements?.eventually_due || [],
          past_due: account.requirements?.past_due || [],
          pending_verification: account.requirements?.pending_verification || [],
        },
        
        // Helper status for UI
        status: {
          canAcceptPayments: status.canAcceptPayments,
          onboardingComplete: status.onboardingComplete,
          requiresAction: status.requiresAction,
          pendingRequirements: status.pendingRequirements,
        }
      }
    });

  } catch (error) {
    console.error('Error in GET /api/stripe/connect/accounts/[accountId]:', error);
    
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'Failed to retrieve account information',
      },
      { status: 500 }
    );
  }
}