import { NextRequest, NextResponse } from 'next/server';
import { handleStripeOAuthCallback } from '@/lib/stripe-oauth';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  // Handle OAuth errors
  if (error) {
    const errorDescription = searchParams.get('error_description');
    console.error('Stripe OAuth error:', error, errorDescription);
    
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/chat?error=stripe_oauth_cancelled`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/chat?error=invalid_oauth_response`
    );
  }

  try {
    // Process the OAuth callback
    const result = await handleStripeOAuthCallback(code, state);
    
    if (result.success) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/chat?connected=true&livemode=${result.livemode}`
      );
    } else {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/chat?error=connection_failed`
      );
    }
  } catch (error) {
    console.error('OAuth callback processing error:', error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/chat?error=unexpected_error`
    );
  }
}