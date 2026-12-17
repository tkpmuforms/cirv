import { loadStripe } from '@stripe/stripe-js';

// Replace this with your actual publishable key
const STRIPE_PUBLISHABLE_KEY = '';

export const getStripe = () => {
  return loadStripe(STRIPE_PUBLISHABLE_KEY);
};