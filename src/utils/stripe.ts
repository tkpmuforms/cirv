import { loadStripe } from '@stripe/stripe-js';

// Replace this with your actual publishable key
const STRIPE_PUBLISHABLE_KEY = 'pk_test_TYooMQauvdEDq54NiTphI7jx';

export const getStripe = () => {
  return loadStripe(STRIPE_PUBLISHABLE_KEY);
};