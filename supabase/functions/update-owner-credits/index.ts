
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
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
    // Create a Supabase client with the Auth context of the function
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get request data
    const { bookingId } = await req.json()
    
    if (!bookingId) {
      return new Response(
        JSON.stringify({ error: 'Booking ID is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    console.log('Processing owner credit update for booking:', bookingId)

    // Get the booking details and car owner information
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select(`
        id,
        car_id,
        status,
        total_credits,
        cars (
          profile_id
        )
      `)
      .eq('id', bookingId)
      .single()

    if (bookingError || !booking) {
      console.error('Error fetching booking:', bookingError)
      return new Response(
        JSON.stringify({ error: 'Booking not found', details: bookingError }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      )
    }

    // Only proceed if the booking is confirmed
    if (booking.status !== 'checked-in') {
      console.log('No credit update needed - booking status is:', booking.status)
      return new Response(
        JSON.stringify({ message: 'No action needed, booking is not confirmed' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      )
    }

    const ownerId = booking.cars.profile_id
    const totalCredits = booking.total_credits

    console.log(`Updating owner (${ownerId}) credit balance, adding ${totalCredits} credits`)

    // Get current credit balance
    const { data: currentProfile, error: profileError } = await supabase
      .from('profiles')
      .select('credit_balance')
      .eq('id', ownerId)
      .single()

    if (profileError) {
      console.error('Error fetching profile credit balance:', profileError)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch current credit balance', details: profileError }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    const currentBalance = currentProfile.credit_balance || 0
    console.log('Current credit balance:', currentBalance)

    // Update owner's credit balance
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ credit_balance: currentBalance + totalCredits })
      .eq('id', ownerId)

    if (updateError) {
      console.error('Error updating credit balance:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to update credit balance', details: updateError }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log('Credit balance updated successfully')
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Owner credit balance updated successfully',
        previousBalance: currentBalance,
        newBalance: currentBalance + totalCredits,
        added: totalCredits
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal Server Error', details: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
