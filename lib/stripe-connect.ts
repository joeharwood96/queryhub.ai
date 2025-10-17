import Stripe from 'stripe';

/**
 * Stripe Connect Integration Library
 * 
 * This file handles all Stripe Connect operations including:
 * - Creating connected accounts with proper controller configuration
 * - Managing account onboarding via Account Links
 * - Creating products on connected accounts
 * - Processing payments with application fees
 * 
 * Uses Stripe API version 2025-08-27.basil as requested
 */

// Environment variable validation with helpful error messages
function getRequiredEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `❌ Missing required environment variable: ${name}\n\n` +
      `Please add this to your .env.local file:\n` +
      `${name}=your_${name.toLowerCase()}_here\n\n` +
      `You can find this value in your Stripe Dashboard under Developers > API keys`
    );
  }
  return value;
}

// Initialize Stripe with Connect capabilities
// Using the latest API version as requested
const stripe = new Stripe(getRequiredEnvVar('STRIPE_SECRET_KEY'), {
  apiVersion: '2025-08-27.basil',
});

/**
 * Creates a new connected account with proper controller configuration
 * 
 * Key Connect concepts:
 * - controller.fees.payer: 'account' = Connected account pays Stripe fees
 * - controller.losses.payments: 'stripe' = Stripe handles disputes/chargebacks
 * - controller.stripe_dashboard.type: 'full' = Account gets full Stripe dashboard access
 * 
 * Note: We use controller properties, NOT top-level type: 'express'/'standard'/'custom'
 */
export async function createConnectedAccount(params: {
  email?: string;
  country?: string;
  businessName?: string;
}) {
  try {
    const account = await stripe.accounts.create({
      // Controller configuration as specified in requirements
      controller: {
        // Platform controls fee collection - connected account pays fees
        fees: {
          payer: 'account' as const
        },
        // Stripe handles payment disputes and losses
        losses: {
          payments: 'stripe' as const
        },
        // Connected account gets full access to Stripe dashboard
        stripe_dashboard: {
          type: 'full' as const
        }
      },
      // Optional account details
      ...(params.email && { email: params.email }),
      ...(params.country && { country: params.country }),
      ...(params.businessName && { 
        business_profile: { 
          name: params.businessName 
        } 
      }),
    });

    return {
      success: true,
      account,
    };
  } catch (error) {
    console.error('Error creating connected account:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Retrieves connected account status and details
 * 
 * This checks the current onboarding status and capabilities of the account.
 * Key status fields:
 * - charges_enabled: Can process payments
 * - details_submitted: Has completed onboarding
 * - requirements: What's needed to complete setup
 */
export async function getConnectedAccount(accountId: string) {
  try {
    const account = await stripe.accounts.retrieve(accountId);
    
    return {
      success: true,
      account,
      // Helper status indicators
      status: {
        canAcceptPayments: account.charges_enabled,
        onboardingComplete: account.details_submitted,
        requiresAction: account.requirements?.currently_due?.length > 0,
        pendingRequirements: account.requirements?.currently_due || [],
      }
    };
  } catch (error) {
    console.error('Error retrieving connected account:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Account not found',
    };
  }
}

/**
 * Creates an Account Link for onboarding
 * 
 * Account Links guide users through Stripe's hosted onboarding flow.
 * They handle KYC, bank account setup, and compliance requirements.
 */
export async function createAccountLink(accountId: string, returnUrl: string, refreshUrl: string) {
  try {
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      return_url: returnUrl,
      refresh_url: refreshUrl,
      type: 'account_onboarding',
    });

    return {
      success: true,
      url: accountLink.url,
    };
  } catch (error) {
    console.error('Error creating account link:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create onboarding link',
    };
  }
}

/**
 * Creates a product on a connected account
 * 
 * Uses the Stripe-Account header to create products on behalf of the connected account.
 * This is a key Connect pattern - making API calls "on behalf of" connected accounts.
 */
export async function createProduct(
  accountId: string, 
  productData: {
    name: string;
    description?: string;
    priceInCents: number;
    currency: string;
  }
) {
  try {
    const product = await stripe.products.create({
      name: productData.name,
      description: productData.description,
      default_price_data: {
        unit_amount: productData.priceInCents,
        currency: productData.currency.toLowerCase(),
      },
    }, {
      // Critical: Use stripeAccount to set Stripe-Account header
      stripeAccount: accountId,
    });

    return {
      success: true,
      product,
    };
  } catch (error) {
    console.error('Error creating product:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create product',
    };
  }
}

/**
 * Lists products for a connected account
 * 
 * Retrieves all products created on behalf of the connected account.
 */
export async function listProducts(accountId: string, limit: number = 20) {
  try {
    const products = await stripe.products.list({
      limit,
      active: true,
    }, {
      // Use connected account header to get their products
      stripeAccount: accountId,
    });

    return {
      success: true,
      products: products.data,
    };
  } catch (error) {
    console.error('Error listing products:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to list products',
    };
  }
}

/**
 * Creates a Checkout session with application fee
 * 
 * This is how we monetize the platform - by taking an application fee
 * from each transaction. The fee is specified in cents.
 * 
 * Key Connect payment pattern:
 * 1. Create checkout session on connected account (stripeAccount header)
 * 2. Include application_fee_amount in payment_intent_data
 * 3. Platform receives the application fee, connected account gets the rest
 */
export async function createCheckoutSession(
  accountId: string,
  params: {
    priceId: string;
    quantity: number;
    applicationFeeAmount: number; // In cents - this is your platform revenue
    successUrl: string;
    cancelUrl: string;
  }
) {
  try {
    const session = await stripe.checkout.sessions.create({
      line_items: [{
        price: params.priceId,
        quantity: params.quantity,
      }],
      payment_intent_data: {
        // Application fee - this is how you make money from the platform
        application_fee_amount: params.applicationFeeAmount,
      },
      mode: 'payment',
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
    }, {
      // Process payment on behalf of connected account
      stripeAccount: accountId,
    });

    return {
      success: true,
      session,
      checkoutUrl: session.url,
    };
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create checkout session',
    };
  }
}

/**
 * Gets analytics data for a connected account
 * 
 * This demonstrates how to fetch analytics data for AI chat integration.
 * You can query charges, customers, products, etc. on behalf of connected accounts.
 */
export async function getConnectedAccountAnalytics(
  accountId: string, 
  dateRange: { start: Date; end: Date }
) {
  try {
    // Get charges (transactions) for the date range
    const charges = await stripe.charges.list({
      created: {
        gte: Math.floor(dateRange.start.getTime() / 1000),
        lte: Math.floor(dateRange.end.getTime() / 1000),
      },
      limit: 100,
    }, {
      stripeAccount: accountId,
    });

    // Calculate basic metrics
    const successfulCharges = charges.data.filter(charge => charge.status === 'succeeded');
    const totalRevenue = successfulCharges.reduce((sum, charge) => sum + charge.amount, 0);
    const totalTransactions = successfulCharges.length;

    return {
      success: true,
      analytics: {
        totalRevenue: totalRevenue / 100, // Convert cents to dollars
        totalTransactions,
        averageOrderValue: totalTransactions > 0 ? totalRevenue / totalTransactions / 100 : 0,
        charges: charges.data,
      }
    };
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch analytics',
    };
  }
}

/**
 * Gets platform-level application fee analytics
 * 
 * This shows your revenue as the platform owner from application fees.
 */
export async function getPlatformAnalytics(dateRange: { start: Date; end: Date }) {
  try {
    const applicationFees = await stripe.applicationFees.list({
      created: {
        gte: Math.floor(dateRange.start.getTime() / 1000),
        lte: Math.floor(dateRange.end.getTime() / 1000),
      },
      limit: 100,
    });

    const totalPlatformRevenue = applicationFees.data.reduce(
      (sum, fee) => sum + fee.amount, 0
    );

    return {
      success: true,
      analytics: {
        totalPlatformRevenue: totalPlatformRevenue / 100, // Convert cents to dollars
        totalApplicationFees: applicationFees.data.length,
        applicationFees: applicationFees.data,
      }
    };
  } catch (error) {
    console.error('Error fetching platform analytics:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch platform analytics',
    };
  }
}