import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

Deno.serve(async (req) => {
  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    // Get expired pending bookings
    const { data: expiredBookings, error: fetchError } = await supabaseClient
      .from('bookings')
      .select(`
        id,
        cars (
          make,
          model,
          year,
          profiles (
            display_name
          )
        ),
        profile_id,
        profiles (
          display_name
        ),
        start_date,
        end_date
      `)
      .eq('status', 'pending')
      .lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())

    if (fetchError) throw fetchError

    // Update status and send emails
    for (const booking of expiredBookings) {
      // Update booking status
      const { error: updateError } = await supabaseClient
        .from('bookings')
        .update({ status: 'expired' })
        .eq('id', booking.id)

      if (updateError) throw updateError

      const { data: renterEmail } = await supabaseClient.functions.invoke('get-user-by-id', {
        body: { userId: booking.profile_id }
      })

      // Send email to renter
      await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-booking-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
        },
        body: JSON.stringify({
          type: 'expired_booking',
          bookingId: booking.id,
          recipientEmail: renterEmail.email,
          carDetails: {
            make: booking.cars.make,
            model: booking.cars.model,
            year: booking.cars.year,
          },
          dates: {
            start: booking.start_date,
            end: booking.end_date,
          },
          recipientName: booking.profiles.display_name,
          otherPartyName: booking.cars.profiles.display_name,
        }),
      })
    }

    return new Response(JSON.stringify({ processed: expiredBookings.length }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})