import Stripe from 'stripe';
import { prisma } from './prisma';

// Initialize Stripe with OAuth capabilities
const stripe = new Stripe(process.env.STRIPE_CLIENT_SECRET!, {
  apiVersion: '2024-06-20',
});

// Simple encryption for storing OAuth tokens (use proper encryption in production)
function encryptToken(token: string): string {
  // TODO: Implement proper encryption
  return Buffer.from(token).toString('base64');
}

function decryptToken(encryptedToken: string): string {
  // TODO: Implement proper decryption
  return Buffer.from(encryptedToken, 'base64').toString();
}

export async function createStripeOAuthUrl(userId: string): Promise<string> {
  const state = `${userId}_${Date.now()}`; // Simple state parameter
  
  const params = new URLSearchParams({
    client_id: process.env.STRIPE_CLIENT_ID!,
    scope: 'read_only',
    response_type: 'code',
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/stripe/callback`,
    state,
  });

  return `https://connect.stripe.com/oauth/authorize?${params}`;
}

export async function handleStripeOAuthCallback(code: string, state: string) {
  try {
    // Extract user ID from state
    const [userId] = state.split('_');
    
    // Exchange authorization code for access token
    const response = await stripe.oauth.token({
      grant_type: 'authorization_code',
      code,
    });

    // Store the connection in database
    const connection = await prisma.stripeConnection.upsert({
      where: { clerkUserId: userId },
      update: {
        stripeAccountId: response.stripe_user_id,
        accessToken: encryptToken(response.access_token),
        refreshToken: response.refresh_token ? encryptToken(response.refresh_token) : null,
        scope: ['read_only'],
        livemode: response.livemode,
        lastUsedAt: new Date(),
        isActive: true,
      },
      create: {
        clerkUserId: userId,
        stripeAccountId: response.stripe_user_id,
        accessToken: encryptToken(response.access_token),
        refreshToken: response.refresh_token ? encryptToken(response.refresh_token) : null,
        scope: ['read_only'],
        livemode: response.livemode,
      },
    });

    return {
      success: true,
      connection,
      accountId: response.stripe_user_id,
      livemode: response.livemode,
    };
  } catch (error) {
    console.error('Stripe OAuth callback error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function getStripeConnection(userId: string) {
  return await prisma.stripeConnection.findUnique({
    where: { clerkUserId: userId },
  });
}

export async function createConnectedStripeClient(userId: string): Promise<Stripe | null> {
  const connection = await getStripeConnection(userId);
  
  if (!connection || !connection.isActive) {
    return null;
  }

  // Update last used timestamp
  await prisma.stripeConnection.update({
    where: { id: connection.id },
    data: { lastUsedAt: new Date() },
  });

  // Create Stripe client with user's access token
  const accessToken = decryptToken(connection.accessToken);
  
  return new Stripe(accessToken, {
    apiVersion: '2024-06-20',
    stripeAccount: connection.stripeAccountId,
  });
}

export async function disconnectStripe(userId: string) {
  const connection = await getStripeConnection(userId);
  
  if (connection) {
    // Deauthorize the connection on Stripe's side
    try {
      await stripe.oauth.deauthorize({
        client_id: process.env.STRIPE_CLIENT_ID!,
        stripe_user_id: connection.stripeAccountId,
      });
    } catch (error) {
      console.error('Error deauthorizing Stripe connection:', error);
    }

    // Remove from our database
    await prisma.stripeConnection.delete({
      where: { id: connection.id },
    });
  }

  return { success: true };
}