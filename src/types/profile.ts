export interface Profile {
  id: string;
  credit_balance: number;
  avatar_url: string;
  display_name: string;
  phone_number?: string;
  email_verified?: boolean;
  identity_verified?: boolean;
  plaid_identity_status?: string;
  plaid_identity_verified_at?: string;
  user_id: string;
  about?: string;
  created_at?: string;
}