import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { Configuration, PlaidApi, PlaidEnvironments } from 'npm:plaid'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const configuration = new Configuration({
      basePath: PlaidEnvironments.sandbox,
      baseOptions: {
        headers: {
          'PLAID-CLIENT-ID': Deno.env.get('PLAID_CLIENT_ID'),
          'PLAID-SECRET': Deno.env.get('PLAID_SECRET'),
        },
      },
    });

    const client = new PlaidApi(configuration);

    const request = {
      user: {
        client_user_id: 'unique-user-id', // This should be replaced with actual user ID
      },
      client_name: 'Car Rental App',
      products: ['identity'],
      language: 'en',
      country_codes: ['US'],
    };

    console.log('Creating link token...');
    const createTokenResponse = await client.linkTokenCreate(request);
    console.log('Link token created successfully');

    return new Response(
      JSON.stringify({ link_token: createTokenResponse.data.link_token }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (error) {
    console.error('Error creating link token:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})