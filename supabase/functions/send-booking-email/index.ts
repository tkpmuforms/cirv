import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
import { Resend } from 'npm:resend'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailRequest {
  type: 'new_booking' | 'expired_booking'
  bookingId: string
  recipientEmail: string
  carDetails: {
    make: string
    model: string
    year: number
  }
  dates: {
    start: string
    end: string
  }
  recipientName: string
  otherPartyName: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const resend = new Resend(Deno.env.get('RESEND_API_KEY'))

    const { type, bookingId, recipientEmail, carDetails, dates, recipientName, otherPartyName } = await req.json() as EmailRequest

    const getEmailContent = () => {
      const carString = `${carDetails.year} ${carDetails.make} ${carDetails.model}`
      const dateString = `from ${new Date(dates.start).toLocaleDateString()} to ${new Date(dates.end).toLocaleDateString()}`
      
      if (type === 'new_booking') {
        return {
          subject: 'New Booking Request',
          html: `
            <h1>New Booking Request</h1>
            <p>Hello ${recipientName},</p>
            <p>${otherPartyName} has requested to book your ${carString} ${dateString}.</p>
            <p>Please review and respond to this request within 24 hours.</p>
            <a href="${Deno.env.get('SUPABASE_URL')}/bookings/${bookingId}" 
               style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Booking Details
            </a>
          `
        }
      }

      return {
        subject: 'Booking Request Expired',
        html: `
          <h1>Booking Request Expired</h1>
          <p>Hello ${recipientName},</p>
          <p>Your booking request for ${carString} ${dateString} has expired.</p>
          <p>The owner did not respond within 24 hours. You can try booking another car.</p>
          <a href="${Deno.env.get('SUPABASE_URL')}/cars" 
             style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Browse Cars
          </a>
        `
      }
    }

    const { subject, html } = getEmailContent()

    const data = await resend.emails.send({
      from: 'Car Rental <notifications@your-domain.com>',
      to: recipientEmail,
      subject,
      html,
    })

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})