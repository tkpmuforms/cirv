import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
import { Resend } from 'npm:resend'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailRequest {
  type: 'new_booking' | 'expired_booking' | 'booking_decision'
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
  decision?: 'confirmed' | 'rejected'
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

    const { type, bookingId, recipientEmail, carDetails, dates, recipientName, otherPartyName, decision } = await req.json() as EmailRequest

    const getEmailContent = () => {
      const carString = `${carDetails.year} ${carDetails.make} ${carDetails.model}`
      const dateString = `from ${new Date(dates.start).toLocaleDateString()} to ${new Date(dates.end).toLocaleDateString()}`
      
      if (type === 'new_booking') {
        return {
          subject: 'CIRV: New Booking Request',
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

      if (type === 'booking_decision') {
        const status = decision === 'confirmed' ? 'confirmed' : 'rejected'
        const actionText = decision === 'confirmed' 
          ? 'Your booking has been confirmed! You can now proceed with the rental.' 
          : 'Unfortunately, your booking request has been rejected. You can try booking another car.'
        const ctaText = decision === 'confirmed' ? 'View Booking Details' : 'Browse Cars'
        const ctaLink = decision === 'confirmed' 
          ? `${Deno.env.get('SUPABASE_URL')}/bookings/${bookingId}`
          : `${Deno.env.get('SUPABASE_URL')}/cars`

        return {
          subject: `CIRV: Booking Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          html: `
            <h1>Booking Update</h1>
            <p>Hello ${recipientName},</p>
            <p>${actionText}</p>
            <p>Booking details:</p>
            <ul>
              <li>Car: ${carString}</li>
              <li>Dates: ${dateString}</li>
            </ul>
            <a href="${ctaLink}" 
               style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              ${ctaText}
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

    console.log('Sending email:', {
      to: recipientEmail,
      subject,
      type,
      bookingId,
      decision
    })
console.log('before');

    const data = await resend.emails.send({
      from: 'notifications@cirv.life',
      to: recipientEmail,
      subject,
      html,
    })
    console.log('after');

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Error sending email:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})