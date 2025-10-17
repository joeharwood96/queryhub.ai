import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createAccountLink } from '@/lib/stripe-connect';

/**
 * POST /api/stripe/connect/accounts/[accountId]/onboard
 * 
 * Creates an Account Link for onboarding a connected account.
 * Account Links are Stripe's hosted onboarding flow that handles:
 * - Identity verification (KYC)
 * - Business information collection
 * - Bank account setup for payouts
 * - Tax information
 * 
 * The user will be redirected to Stripe's secure onboarding flow,
 * then redirected back to your app when complete.
 * 
 * Expected body:
 * {
 *   returnUrl: string;  // Where to redirect after successful onboarding
 *   refreshUrl: string; // Where to redirect if the link expires
 * }
 */
export async function POST(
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
          message: 'You must be logged in to create onboarding links'
        },
        { status: 401 }
      );
    }

    const { accountId } = params;

    // Validate account ID
    if (!accountId || !accountId.startsWith('acct_')) {
      return NextResponse.json(
        {
          error: 'Invalid account ID',
          message: 'Account ID must be a valid Stripe account identifier'
        },
        { status: 400 }
      );
    }

    // Parse request body for redirect URLs
    const body = await request.json();
    const { returnUrl, refreshUrl } = body;

    // Validate required URLs
    if (!returnUrl || !refreshUrl) {
      return NextResponse.json(
        {
          error: 'Missing required URLs',
          message: 'Both returnUrl and refreshUrl are required'
        },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(returnUrl);
      new URL(refreshUrl);
    } catch {
      return NextResponse.json(
        {
          error: 'Invalid URLs',
          message: 'returnUrl and refreshUrl must be valid URLs'
        },
        { status: 400 }
      );
    }

    // Create the Account Link
    const result = await createAccountLink(accountId, returnUrl, refreshUrl);

    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Failed to create onboarding link',
          message: result.error,
        },
        { status: 400 }
      );
    }

    // Return the onboarding URL
    // The frontend should redirect the user to this URL
    return NextResponse.json({
      success: true,
      onboardingUrl: result.url,
      message: 'Onboarding link created successfully',
      // Additional context for the frontend
      instructions: {
        next_step: 'Redirect user to onboardingUrl',
        expires_in: '24 hours',
        note: 'User will be redirected back to returnUrl when complete'
      }
    });

  } catch (error) {
    console.error('Error in POST /api/stripe/connect/accounts/[accountId]/onboard:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('No such account')) {
        return NextResponse.json(
          {
            error: 'Account not found',
            message: 'The specified connected account does not exist'
          },
          { status: 404 }
        );
      }
      
      if (error.message.includes('already submitted')) {
        return NextResponse.json(
          {
            error: 'Already onboarded',
            message: 'This account has already completed onboarding'
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'Failed to create onboarding link',
      },
      { status: 500 }
    );
  }
}