import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createConnectedAccount } from '@/lib/stripe-connect';

/**
 * POST /api/stripe/connect/accounts
 * 
 * Creates a new Stripe Connect account for the authenticated user.
 * This is the first step in allowing users to create their own business
 * on your platform that can accept payments and be analyzed by your AI chat.
 * 
 * Expected body:
 * {
 *   email?: string;
 *   country?: string; 
 *   businessName?: string;
 * }
 */
export async function POST(request: NextRequest) {
  try {
    // Authenticate the user - only logged-in users can create accounts
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { 
          error: 'Authentication required',
          message: 'You must be logged in to create a connected account'
        },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { email, country = 'US', businessName } = body;

    // Create the connected account using our library
    const result = await createConnectedAccount({
      email,
      country,
      businessName,
    });

    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Account creation failed',
          message: result.error,
        },
        { status: 400 }
      );
    }

    // Return the account details
    // Note: In a real app, you might want to store the mapping between
    // your user ID and the Stripe account ID in your database
    return NextResponse.json({
      success: true,
      account: {
        id: result.account.id,
        email: result.account.email,
        country: result.account.country,
        created: result.account.created,
        // Status information for the UI
        charges_enabled: result.account.charges_enabled,
        details_submitted: result.account.details_submitted,
        requirements: result.account.requirements,
      },
      message: 'Connected account created successfully! Next step: complete onboarding.',
    });

  } catch (error) {
    console.error('Error in POST /api/stripe/connect/accounts:', error);
    
    // Handle specific error types with helpful messages
    if (error instanceof Error) {
      if (error.message.includes('Missing required environment variable')) {
        return NextResponse.json(
          {
            error: 'Configuration Error',
            message: 'Stripe Connect is not properly configured. Please check your environment variables.',
            details: error.message,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'An unexpected error occurred while creating the account',
      },
      { status: 500 }
    );
  }
}