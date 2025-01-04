import { Resend } from 'npm:resend';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailRequest {
  type: 'new_booking' | 'expired_booking' | 'booking_decision' | 'booking_received';
  bookingId: string;
  recipientEmail: string;
  carDetails: {
    make: string;
    model: string;
    year: number;
  };
  dates: {
    start: string;
    end: string;
  };
  recipientName: string;
  otherPartyName: string;
  decision?: 'confirmed' | 'rejected';
  insuranceOption?: 'own' | 'coverage';
  totalCredits?: number;
  insuranceCost?: number;
  serviceFee?: number;
  taxAmount?: number;
  totalAmount?: number;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resend = new Resend(Deno.env.get('RESEND_API_KEY'));
    const {
      type,
      recipientEmail,
      carDetails,
      dates,
      recipientName,
      otherPartyName,
      decision,
      insuranceOption,
      totalCredits,
      insuranceCost,
      serviceFee,
      taxAmount,
      totalAmount,
    } = await req.json() as EmailRequest;

    const carString = `${carDetails.year} ${carDetails.make} ${carDetails.model}`;
    const dateString = `from ${new Date(dates.start).toLocaleDateString()} to ${new Date(dates.end).toLocaleDateString()}`;
    
    let subject = '';
    let html = '';

    if (type === 'booking_received') {
      subject = 'CIRV: Booking Request Received';
      html = `
        <h1>Booking Request Received</h1>
        <p>Hello ${recipientName},</p>
        <p>Your booking request for the ${carString} ${dateString} has been sent to the owner.</p>
        <p>The owner will review your request and respond within 24 hours.</p>
        <h2>Booking Details:</h2>
        <ul>
          <li>Car: ${carString}</li>
          <li>Dates: ${dateString}</li>
          <li>Credits Used: ${totalCredits}</li>
          <li>Insurance: ${insuranceOption === 'own' ? 'Own Insurance' : 'Coverage Purchased'}</li>
        </ul>
        <h2>Payment Breakdown:</h2>
        <ul>
          ${insuranceOption === 'coverage' ? `<li>Insurance Cost: $${insuranceCost?.toFixed(2)}</li>` : ''}
          <li>Service Fee: $${serviceFee?.toFixed(2)}</li>
          <li>Tax: $${taxAmount?.toFixed(2)}</li>
          <li>Total Amount: $${totalAmount?.toFixed(2)}</li>
        </ul>
        <p>You will receive another email once the owner responds to your request.</p>
        <a href="${Deno.env.get('APP_URL')}/bookings" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Booking Details
        </a>
      `;
    } else if (type === 'new_booking') {
      subject = 'CIRV: New Booking Request';
      html = `
        <h1>New Booking Request</h1>
        <p>Hello ${recipientName},</p>
        <p>${otherPartyName} has requested to book your ${carString} ${dateString}.</p>
        <p>Insurance: ${insuranceOption === 'own' ? 'Own Insurance' : 'Coverage Purchased'}</p>
        <p>You will earn <strong>${totalCredits} credits</strong> when this booking is confirmed.</p>
        <p>Please review and respond to this request within 24 hours.</p>
        <a href="${Deno.env.get('APP_URL')}/bookings" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Booking Details
        </a>
      `;
    } else if (type === 'booking_decision') {
      const status = decision === 'confirmed' ? 'confirmed' : 'rejected';
      const actionText = decision === 'confirmed' 
        ? 'Your booking has been confirmed! Go to your Rides to view your check-in instructions.' 
        : 'Unfortunately, your booking request has been rejected. You can try booking another car.';
      const ctaText = decision === 'confirmed' ? 'View Booking Details' : 'Browse Cars';
      const ctaLink = decision === 'confirmed' 
        ? `${Deno.env.get('APP_URL')}/bookings`
        : `${Deno.env.get('APP_URL')}`;

      subject = `CIRV: Booking Request ${status.charAt(0).toUpperCase() + status.slice(1)}`;
      html = `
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
      `;
    } else {
      subject = 'CIRV: Booking Request Expired';
      html = `
        <h1>Booking Request Expired</h1>
        <p>Hello ${recipientName},</p>
        <p>Your booking request for ${carString} ${dateString} has expired.</p>
        <p>The owner did not respond within 24 hours. You can try booking another car.</p>
        <a href="${Deno.env.get('APP_URL')}/" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Browse Cars
        </a>
      `;
    }

    const data = await resend.emails.send({
      from: 'CIRV <notifications@cirv.life>',
      to: [recipientEmail],
      subject,
      html,
    });

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});