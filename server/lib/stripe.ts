import Stripe from 'stripe';

// Initialize Stripe with a placeholder key that should be replaced with real key from environment
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'placeholder_key', {
  apiVersion: '2023-10-16', // Use a stable API version
});

/**
 * Creates a Payment Intent for one-time stake payments
 * @param amount Amount in cents (e.g., 1000 for $10.00)
 * @param metadata Additional metadata for the payment intent
 * @returns The client secret needed for confirming the payment on the client
 */
export async function createPaymentIntent(amount: number, metadata?: Record<string, string>) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('Missing Stripe secret key');
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      metadata,
      payment_method_types: ['card'],
    });

    return { clientSecret: paymentIntent.client_secret };
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
}

/**
 * Creates a new Stripe customer
 * @param email Customer email
 * @param name Customer name
 * @returns The Stripe customer ID
 */
export async function createCustomer(email: string, name: string) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('Missing Stripe secret key');
    }

    const customer = await stripe.customers.create({
      email,
      name,
    });

    return customer.id;
  } catch (error) {
    console.error('Error creating customer:', error);
    throw error;
  }
}

/**
 * Transfers funds from platform balance to a user's connected account
 * @param amount Amount in cents to transfer
 * @param destination Stripe account ID of the recipient
 * @param metadata Additional metadata for the transfer
 * @returns The created transfer
 */
export async function transferFunds(amount: number, destination: string, metadata?: Record<string, string>) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('Missing Stripe secret key');
    }

    const transfer = await stripe.transfers.create({
      amount,
      currency: 'usd',
      destination,
      metadata,
    });

    return transfer;
  } catch (error) {
    console.error('Error transferring funds:', error);
    throw error;
  }
}

/**
 * Retrieves a payment intent by ID
 * @param paymentIntentId The Stripe payment intent ID
 * @returns The payment intent
 */
export async function getPaymentIntent(paymentIntentId: string) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('Missing Stripe secret key');
    }

    return await stripe.paymentIntents.retrieve(paymentIntentId);
  } catch (error) {
    console.error('Error retrieving payment intent:', error);
    throw error;
  }
}

/**
 * Creates a refund for a payment
 * @param paymentIntentId Payment intent ID to refund
 * @param amount Amount to refund (default: full amount)
 * @returns The created refund
 */
export async function createRefund(paymentIntentId: string, amount?: number) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('Missing Stripe secret key');
    }

    const refundParams: Stripe.RefundCreateParams = {
      payment_intent: paymentIntentId,
    };

    if (amount) {
      refundParams.amount = amount;
    }

    return await stripe.refunds.create(refundParams);
  } catch (error) {
    console.error('Error creating refund:', error);
    throw error;
  }
}

export default stripe;