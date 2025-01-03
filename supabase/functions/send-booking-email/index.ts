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
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const resend = new Resend(resendApiKey)

    const emailRequest = await req.json() as EmailRequest;
    console.log('Processing email request:', emailRequest);

    const getEmailContent = () => {
      const carString = `${emailRequest.carDetails.year} ${emailRequest.carDetails.make} ${emailRequest.carDetails.model}`
      const dateString = `from ${new Date(emailRequest.dates.start).toLocaleDateString()} to ${new Date(emailRequest.dates.end).toLocaleDateString()}`
      
      if (emailRequest.type === 'new_booking') {
        return {
          subject: 'New Booking Request',
          html: `
            <h1>New Booking Request</h1>
            <p>Hello ${emailRequest.recipientName},</p>
            <p>${emailRequest.otherPartyName} has requested to book your ${carString} ${dateString}.</p>
            <p>Please review and respond to this request within 24 hours.</p>
            <a href="${Deno.env.get('SUPABASE_URL')}/bookings/${emailRequest.bookingId}" 
               style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Booking Details
            </a>
          `
        }
      }

      if (emailRequest.type === 'booking_decision') {
        const status = emailRequest.decision === 'confirmed' ? 'confirmed' : 'rejected'
        const actionText = emailRequest.decision === 'confirmed' 
          ? 'Your booking has been confirmed! You can now proceed with the rental.' 
          : 'Unfortunately, your booking request has been rejected. You can try booking another car.'
        const ctaText = emailRequest.decision === 'confirmed' ? 'View Booking Details' : 'Browse Cars'
        const ctaLink = emailRequest.decision === 'confirmed' 
          ? `${Deno.env.get('SUPABASE_URL')}/bookings/${emailRequest.bookingId}`
          : `${Deno.env.get('SUPABASE_URL')}/cars`

        return {
          subject: `Booking Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          html: `
            <h1>Booking Update</h1>
            <p>Hello ${emailRequest.recipientName},</p>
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
          <p>Hello ${emailRequest.recipientName},</p>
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
      to: emailRequest.recipientEmail,
      subject,
      type: emailRequest.type,
      bookingId: emailRequest.bookingId,
      decision: emailRequest.decision
    })

    const data = await resend.emails.send({
      from: 'CIRV Rides <notifications@cirv.life>',
      to: emailRequest.recipientEmail,
      subject,
      html,
    })

    console.log('Email sent successfully:', data);

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Error sending email:', error)
    return new Response(JSON.stringify({ 
      error: error.message,
      stack: error.stack 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})