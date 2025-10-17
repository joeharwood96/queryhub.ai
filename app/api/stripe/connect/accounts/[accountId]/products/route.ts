import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createProduct, listProducts } from '@/lib/stripe-connect';

/**
 * Product Management API Routes
 * 
 * GET  /api/stripe/connect/accounts/[accountId]/products - List products
 * POST /api/stripe/connect/accounts/[accountId]/products - Create product
 * 
 * These endpoints manage products on behalf of connected accounts.
 * Products created here will be available for purchase on the storefront
 * and their performance can be analyzed by the AI chat system.
 */

/**
 * GET /api/stripe/connect/accounts/[accountId]/products
 * 
 * Lists all products for a connected account.
 * Used to display products in management UI and storefront.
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
          message: 'You must be logged in to view products'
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

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    // Fetch products from Stripe
    const result = await listProducts(accountId, limit);

    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Failed to fetch products',
          message: result.error,
        },
        { status: 400 }
      );
    }

    // Return products with helpful metadata
    return NextResponse.json({
      success: true,
      products: result.products.map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        active: product.active,
        created: product.created,
        updated: product.updated,
        images: product.images,
        // Include default price information if available
        default_price: product.default_price ? {
          id: typeof product.default_price === 'string' ? product.default_price : product.default_price.id,
          unit_amount: typeof product.default_price === 'object' ? product.default_price.unit_amount : null,
          currency: typeof product.default_price === 'object' ? product.default_price.currency : null,
        } : null,
      })),
      pagination: {
        count: result.products.length,
        has_more: result.products.length === limit,
      }
    });

  } catch (error) {
    console.error('Error in GET /api/stripe/connect/accounts/[accountId]/products:', error);
    
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'Failed to fetch products',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/stripe/connect/accounts/[accountId]/products
 * 
 * Creates a new product on a connected account.
 * 
 * Expected body:
 * {
 *   name: string;           // Product name
 *   description?: string;   // Product description
 *   priceInCents: number;   // Price in smallest currency unit (e.g., cents for USD)
 *   currency: string;       // Currency code (e.g., 'usd', 'eur')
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
          message: 'You must be logged in to create products'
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

    // Parse and validate request body
    const body = await request.json();
    const { name, description, priceInCents, currency = 'usd' } = body;

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        {
          error: 'Invalid product name',
          message: 'Product name is required and must be a non-empty string'
        },
        { status: 400 }
      );
    }

    if (!priceInCents || typeof priceInCents !== 'number' || priceInCents < 1) {
      return NextResponse.json(
        {
          error: 'Invalid price',
          message: 'Price must be a positive number in cents (minimum 1 cent)'
        },
        { status: 400 }
      );
    }

    // Validate currency code (basic validation)
    if (typeof currency !== 'string' || currency.length !== 3) {
      return NextResponse.json(
        {
          error: 'Invalid currency',
          message: 'Currency must be a 3-letter currency code (e.g., USD, EUR, GBP)'
        },
        { status: 400 }
      );
    }

    // Create the product
    const result = await createProduct(accountId, {
      name: name.trim(),
      description: description?.trim(),
      priceInCents,
      currency: currency.toLowerCase(),
    });

    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Product creation failed',
          message: result.error,
        },
        { status: 400 }
      );
    }

    // Return the created product with helpful metadata
    const product = result.product;
    return NextResponse.json({
      success: true,
      product: {
        id: product.id,
        name: product.name,
        description: product.description,
        active: product.active,
        created: product.created,
        // Include price information
        default_price: product.default_price ? {
          id: typeof product.default_price === 'string' ? product.default_price : product.default_price.id,
          unit_amount: typeof product.default_price === 'object' ? product.default_price.unit_amount : priceInCents,
          currency: typeof product.default_price === 'object' ? product.default_price.currency : currency.toLowerCase(),
        } : null,
      },
      message: 'Product created successfully! It will be available on your storefront immediately.',
    });

  } catch (error) {
    console.error('Error in POST /api/stripe/connect/accounts/[accountId]/products:', error);
    
    // Handle specific Stripe errors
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
      
      if (error.message.includes('not enabled for payments')) {
        return NextResponse.json(
          {
            error: 'Account not ready',
            message: 'This account must complete onboarding before creating products'
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'Failed to create product',
      },
      { status: 500 }
    );
  }
}