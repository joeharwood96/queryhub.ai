import { auth } from '@clerk/nextjs/server';
import { createStripeOAuthUrl } from '@/lib/stripe-oauth';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create OAuth URL for this user
    const oauthUrl = await createStripeOAuthUrl(userId);
    
    return NextResponse.json({ 
      success: true, 
      oauthUrl 
    });
  } catch (error) {
    console.error('Stripe connect error:', error);
    return NextResponse.json(
      { error: 'Failed to create OAuth URL' },
      { status: 500 }
    );
  }
}