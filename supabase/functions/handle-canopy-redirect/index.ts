import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get the verification status and booking ID from the request body
    const { verification_status, booking_id } = await req.json()
    
    // Get the app URL from environment variables
    const appUrl = Deno.env.get('APP_URL')
    
    if (!appUrl) {
      throw new Error('APP_URL environment variable is not set')
    }

    // Update the booking status if verification was successful
    if (verification_status === 'success' && booking_id) {
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ insurance_verified: true })
        .eq('id', booking_id)

      if (updateError) {
        console.error('Error updating booking:', updateError)
      }
    }

    // Construct the redirect URL with the verification status
    const redirectUrl = new URL('/bookings', appUrl)
    redirectUrl.searchParams.set('verification_status', verification_status)
    if (booking_id) {
      redirectUrl.searchParams.set('booking_id', booking_id)
    }

    // Return a redirect response
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        'Location': redirectUrl.toString()
      }
    })
  } catch (error) {
    console.error('Error processing verification:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})