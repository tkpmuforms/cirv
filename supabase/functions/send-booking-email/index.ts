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
    vin: string;
  };
  dates: {
    start: string;
    end: string;
  };
  recipientName: string;
  otherPartyName: string;
  decision?: 'confirmed' | 'rejected' | 'confirming-insurance';
  insuranceOption?: 'own' | 'coverage';
  totalCredits?: number;
  insuranceCost?: number;
  serviceFee?: number;
  taxAmount?: number;
  totalAmount?: number;
}

/**
 * Formats a display name into a privacy-focused format showing only first name and first letter of last name
 * Example: "John Doe" -> "John D."
 * 
 * @param displayName The full display name to format
 * @returns Formatted name
 */
const formatNameForPrivacy = (displayName: string | null | undefined): string => {
  if (!displayName) return 'User';
  
  const names = displayName.trim().split(' ');
  
  // If there's only one name, return it
  if (names.length === 1) return names[0];
  
  // Get first name and first letter of last name
  const firstName = names[0];
  const lastInitial = names[names.length - 1].charAt(0);
  
  return `${firstName} ${lastInitial}.`;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resend = new Resend(Deno.env.get('RESEND_API_KEY'));
    const {
      bookingId,
      type,
      recipientEmail,
      carDetails,
      dates,
      recipientName,
      otherPartyName,
      decision = '',
      insuranceOption,
      totalCredits,
      insuranceCost,
      serviceFee,
      taxAmount,
      totalAmount,
    } = await req.json() as EmailRequest;

    // Apply privacy formatting to the other party's name
    // The recipient can see their own name normally
    const privacyFormattedOtherParty = formatNameForPrivacy(otherPartyName);

    const carString = `${carDetails.year} ${carDetails.make} ${carDetails.model}`;
    const dateString = `from ${new Date(dates.start).toLocaleDateString()} to ${new Date(dates.end).toLocaleDateString()}`;
    
    let subject = '';
    let html = '';

    if (type === 'booking_received') {
      subject = 'Your Car Request was Received';
      html = `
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
          Manage Booking
        </a>
      `;
    } else if (type === 'new_booking') {
      subject = 'New Car Request';
      html = `
        <h1>New Booking Request</h1>
        <p>Hello ${recipientName},</p>
        <p>${privacyFormattedOtherParty} has requested to book your ${carString} ${dateString}.</p>
        <p>Insurance: ${insuranceOption === 'own' ? 'Own Insurance' : 'Coverage Purchased'}</p>
        <p>You will earn <strong>${totalCredits} credits</strong> when this booking is confirmed.</p>
        <p>Please review and respond to this request within 24 hours.</p>
        <a href="${Deno.env.get('APP_URL')}/bookings" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Booking Details
        </a>
      `;
    } else if (type === 'booking_decision') {
      let actionText, ctaText = 'Browse Cars';

      switch (decision) {
        case 'confirmed':
          actionText = 'Your booking has been confirmed!';
          ctaText = 'View Booking Details'
        break;
        case 'rejected':
          actionText = 'Unfortunately, your booking request has been rejected. You can try booking another car.';
        break;
        case 'confirming-insurance':
          actionText = 'Your booking has been accepted by the owner but we are unable to share the location of the car until insurance is verified.';
          ctaText = 'Verify Insurance';
        break;
        default:
          actionText = 'Booking is undecided!'
          break;
      }

      const ctaLink = decision === 'confirmed' 
        ? `${Deno.env.get('APP_URL')}/bookings`
        : `${Deno.env.get('APP_URL')}`;

      subject = decision !== 'confirming-insurance' ? `Car Request ${decision?.charAt(0).toUpperCase() + decision?.slice(1)}` : 'Car Request Requires Insurnace Verification';
      html = `
        <h1>Booking Update</h1>
        <p>Hello ${recipientName},</p>
        <p>${actionText}</p>
        <p>Booking details:</p>
        <ul>
          <li>Car: ${carString}</li>
          <li>Dates: ${dateString}</li>
        </ul>
      `;

      if (decision === 'confirmed') {
        html += `
          <div style="background-color: #f4f4f9; padding: 15px; margin: 20px 0; border-left: 4px solid #0070f3;">
            <h2 style="margin-top: 0; color: #0070f3;">Important: Car Check-in Required</h2>
            <p>You must complete the check-in process within 12 hours of your trip start time.</p>
            <p><strong>Check-in requirements:</strong></p>
            <ul>
              <li>Photos of your driver's license (front and back)</li>
              <li>Photos of all four sides of the car</li>
              <li>Photo of the odometer</li>
              <li>Photo of the car interior</li>
            </ul>
            <p>Failure to complete the check-in may result in issues accessing the vehicle.</p>
          </div>
        `;
      }

      if (decision === 'confirming-insurance') {
        html += `
          <div style="background-color: #f4f4f9; padding: 15px; margin: 20px 0; border-left: 4px solid #0070f3;">
            <h2 style="margin-top: 0; color: #0070f3;">Important: Add Insurance Coverage based on your election</h2>
            <p>Please complete the insurance verification process within the next 24 hours to avoid booking cancellation.</p>
            <p><strong>How to Verify Insurance:</strong></p>
            <ul>
                <li>Log in to your insurance provider's app or contact them directly.</li>
                <li>Add full comprehensive coverage with a minimum deductible of $1,500 for VIN: ${carDetails?.vin}.</li>
                <li>Access Cirvspot and go to the Rides → My Trips section.</li>
                <li>Follow the on-screen instructions to finalize the verification process.</li>
            </ul>
            <p>Failure to complete verification within the given timeframe will result in booking cancellation.</p>
        </div>
        `;
      }

      html += `
        <a href="${ctaLink}" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          ${ctaText}
        </a>
      `;
    } else {
      subject = 'Car Request Expired';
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

    html += `<p style="color:#cccccc; font-size: 8px">Booking ID: ${bookingId}</p>`;

    const data = await resend.emails.send({
      from: 'Cirvspot <notifications@cirv.life>',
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
