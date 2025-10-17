import { auth } from '@clerk/nextjs/server';
import { getStripeConnection } from '@/lib/stripe-oauth';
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

    const connection = await getStripeConnection(userId);
    
    if (!connection) {
      return NextResponse.json({
        connected: false,
        connection: null
      });
    }

    // Return connection status without sensitive tokens
    return NextResponse.json({
      connected: true,
      connection: {
        stripeAccountId: connection.stripeAccountId,
        livemode: connection.livemode,
        connectedAt: connection.connectedAt,
        lastUsedAt: connection.lastUsedAt,
        isActive: connection.isActive,
      }
    });
  } catch (error) {
    console.error('Stripe status error:', error);
    return NextResponse.json(
      { error: 'Failed to get connection status' },
      { status: 500 }
    );
  }
}