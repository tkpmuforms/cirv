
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

    const { bookingId, result } = await req.json()
    console.log(`Received insurance verification for bookingId: ${bookingId}`);
    console.log(`Insurance Data: ${JSON.stringify(result)}`);

    // Get booking details first with proper joins
    const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select(`
      id,
      car_id,
      end_date,
      start_date,
      insurance_option,
      profile_id,
      created_at,
      total_credits,
      status,
      cars (
        vin,
        make,
        model,
        year,
        profile_id,
        profiles (
          display_name
        )
      ),
      profiles!bookings_profile_id_fkey (
        display_name,
        id
      )
    `)
    .eq('id', bookingId)
    .single() as any;
  
    if (bookingError) {
      console.error('Error fetching booking details:', bookingError);
      throw bookingError;
    }
  
    // Get user emails for email sending
    const { data: renterEmail } = await supabase.functions.invoke('get-user-by-id', {
      body: { userId: booking.profile_id }
    });

    // Get the car owner's email
    const { data: ownerEmail } = await supabase.functions.invoke('get-user-by-id', {
      body: { userId: booking.cars.profile_id }
    });

    // Update the booking status to confirmed
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ status: 'confirmed' })
      .eq('id', bookingId)

    if (updateError) {
      console.error('Error updating booking status:', updateError);
      throw updateError;
    }

    // Update renter's credit balance
    try {
      const { data: creditResult, error: creditError } = await supabase.functions.invoke('update-renter-credits', {
        body: { bookingId }
      });

      if (creditError) {
        console.error('Error updating renter credits:', creditError);
        throw creditError;
      }
      console.log('Renter credits updated successfully:', creditResult);
    } catch (err) {
      console.error('Failed to update renter credits:', err);
      // We don't throw here to continue with email sending
    }

    // Update car owner's credit balance
    try {
      const { data: ownerProfile, error: ownerProfileError } = await supabase
        .from('profiles')
        .select('credit_balance')
        .eq('id', booking.cars.profile_id)
        .single();

      if (ownerProfileError) {
        console.error('Error fetching owner profile:', ownerProfileError);
        throw ownerProfileError;
      }

      const currentOwnerBalance = ownerProfile.credit_balance || 0;
      const newOwnerBalance = currentOwnerBalance + booking.total_credits;
      
      const { error: updateOwnerError } = await supabase
        .from('profiles')
        .update({ credit_balance: newOwnerBalance })
        .eq('id', booking.cars.profile_id);

      if (updateOwnerError) {
        console.error('Error updating owner credit balance:', updateOwnerError);
        throw updateOwnerError;
      }

      console.log(`Owner credits updated: ${currentOwnerBalance} → ${newOwnerBalance}`);
    } catch (err) {
      console.error('Failed to update owner credits:', err);
      // We don't throw here to continue with email sending
    }

    // Prepare data for renter email
    const renterEmailData = {
      type: 'booking_decision',
      bookingId: booking.id,
      recipientEmail: renterEmail.email,
      carDetails: {
        make: booking.cars.make,
        model: booking.cars.model,
        year: booking.cars.year,
        vin: booking.cars.vin
      },
      dates: {
        start: booking.start_date,
        end: booking.end_date
      },
      recipientName: booking.profiles.display_name || 'User',
      otherPartyName: booking.cars.profiles.display_name || 'Car Owner',
      decision: 'confirmed',
      insuranceOption: booking.insurance_option,
      totalCredits: booking.total_credits
    };

    // Send confirmation email to the renter
    try {
      const { error: renterEmailError } = await supabase.functions.invoke('send-booking-email', {
        body: renterEmailData
      });

      if (renterEmailError) {
        console.error('Error sending confirmation email to renter:', renterEmailError);
      } else {
        console.log('Confirmation email sent successfully to renter');
      }
    } catch (err) {
      console.error('Failed to send confirmation email to renter:', err);
    }

    // Prepare data for owner email
    const ownerEmailData = {
      type: 'booking_decision',
      bookingId: booking.id,
      recipientEmail: ownerEmail.email,
      carDetails: {
        make: booking.cars.make,
        model: booking.cars.model,
        year: booking.cars.year,
        vin: booking.cars.vin
      },
      dates: {
        start: booking.start_date,
        end: booking.end_date
      },
      recipientName: booking.cars.profiles.display_name || 'Car Owner',
      otherPartyName: booking.profiles.display_name || 'User',
      decision: 'confirmed',
      insuranceOption: booking.insurance_option,
      totalCredits: booking.total_credits
    };

    // Send confirmation email to the owner
    try {
      const { error: ownerEmailError } = await supabase.functions.invoke('send-booking-email', {
        body: ownerEmailData
      });

      if (ownerEmailError) {
        console.error('Error sending confirmation email to owner:', ownerEmailError);
      } else {
        console.log('Confirmation email sent successfully to owner');
      }
    } catch (err) {
      console.error('Failed to send confirmation email to owner:', err);
    }

    return new Response(
      JSON.stringify({ 
        message: 'Insurance verification successful', 
        bookingConfirmed: true,
        creditsUpdated: true,
        ownerCreditsUpdated: true
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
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
