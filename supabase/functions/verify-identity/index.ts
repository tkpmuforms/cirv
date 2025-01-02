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
    const { publicToken, client_user_id } = await req.json().catch(() => ({}))

    // If we have a public token, exchange it
    if (publicToken) {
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

      console.log('Exchanging public token...');
      const exchangeResponse = await client.itemPublicTokenExchange({
        public_token: publicToken
      });

      const accessToken = exchangeResponse.data.access_token;

      console.log('Getting identity information...');
      const identityResponse = await client.identityGet({
        access_token: accessToken
      });

      console.log('Identity verification completed successfully');

      return new Response(
        JSON.stringify({ success: true, identity: identityResponse.data }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // If no public token, create a link token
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

    console.log('Creating link token with client_user_id:', client_user_id);
    const createTokenResponse = await client.linkTokenCreate({
      user: {
        client_user_id: client_user_id || 'default-user',
      },
      client_name: 'Car Rental App',
      products: ['identity'],
      language: 'en',
      country_codes: ['US'],
    });

    console.log('Link token created successfully');

    return new Response(
      JSON.stringify({ link_token: createTokenResponse.data.link_token }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})