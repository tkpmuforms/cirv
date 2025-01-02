import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
  type: 'new-request' | 'expired-request';
  bookingId: string;
}

const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, bookingId }: EmailRequest = await req.json();

    // Fetch booking details with car and profiles information
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select(`
        *,
        cars (
          make,
          model,
          year,
          profile_id,
          profiles (
            display_name,
            id
          )
        ),
        profiles (
          display_name,
          id
        )
      `)
      .eq('id', bookingId)
      .single();

    if (bookingError) throw bookingError;
    if (!booking) throw new Error('Booking not found');

    const carOwnerName = booking.cars.profiles.display_name;
    const renterName = booking.profiles.display_name;
    const carDetails = `${booking.cars.year} ${booking.cars.make} ${booking.cars.model}`;
    const startDate = new Date(booking.start_date).toLocaleDateString();
    const endDate = new Date(booking.end_date).toLocaleDateString();
    const appUrl = "https://your-app-url.com"; // Replace with your actual app URL

    let emailContent;
    if (type === 'new-request') {
      // Email to car owner
      emailContent = {
        to: [booking.cars.profiles.id], // This should be the owner's email
        subject: "New Booking Request",
        html: `
          <h2>New Booking Request</h2>
          <p>Hello ${carOwnerName},</p>
          <p>${renterName.split(' ')[0]} has requested to book your ${carDetails}.</p>
          <p><strong>Dates:</strong> ${startDate} - ${endDate}</p>
          <p>Please review and respond to this request within 24 hours.</p>
          <div style="margin: 20px 0;">
            <a href="${appUrl}/bookings" style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Booking Request
            </a>
          </div>
          <p>This request will expire in 24 hours if no action is taken.</p>
        `,
      };
    } else {
      // Email to renter about expired request
      emailContent = {
        to: [booking.profiles.id], // This should be the renter's email
        subject: "Booking Request Expired",
        html: `
          <h2>Booking Request Expired</h2>
          <p>Hello ${renterName},</p>
          <p>Your booking request for the ${carDetails} has expired.</p>
          <p><strong>Dates:</strong> ${startDate} - ${endDate}</p>
          <p>The owner did not respond within 24 hours. Feel free to try booking another vehicle.</p>
          <div style="margin: 20px 0;">
            <a href="${appUrl}/cars" style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Browse Cars
            </a>
          </div>
        `,
      };
    }

    console.log('Sending email:', emailContent);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Car Rental <onboarding@resend.dev>", // Update this with your verified domain
        ...emailContent,
      }),
    });

    if (!res.ok) {
      const error = await res.text();
      throw new Error(error);
    }

    const data = await res.json();
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in send-booking-email function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
};

serve(handler);