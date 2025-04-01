
import { Resend } from 'npm:resend';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CheckoutEmailRequest {
  type: 'renter' | 'owner';
  recipientEmail: string;
  recipientName: string;
  carDetails: {
    make: string;
    model: string;
    year: number;
  };
  bookingDates: {
    start: string;
    end: string;
  };
  otherPartyName: string;
  milesDriven?: number | null;
}

/**
 * Formats a display name into a privacy-focused format showing only first name and first letter of last name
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
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (!RESEND_API_KEY) {
      console.error('RESEND_API_KEY environment variable is not set');
      return new Response(
        JSON.stringify({ error: 'Server configuration error: Missing API key' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    const resend = new Resend(RESEND_API_KEY);
    
    const requestData = await req.json();
    
    const {
      type,
      recipientEmail,
      recipientName,
      carDetails,
      bookingDates,
      otherPartyName,
      milesDriven,
    } = requestData as CheckoutEmailRequest;

    if (!recipientEmail) {
      console.error('Missing recipient email');
      return new Response(
        JSON.stringify({ error: 'Missing recipient email' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Apply privacy formatting to the other party's name
    const privacyFormattedOtherParty = formatNameForPrivacy(otherPartyName);

    const carString = `${carDetails.year} ${carDetails.make} ${carDetails.model}`;
    const dateString = `from ${new Date(bookingDates.start).toLocaleDateString()} to ${new Date(bookingDates.end).toLocaleDateString()}`;
    
    let subject = '';
    let html = '';

    const APP_URL = Deno.env.get('APP_URL') || 'https://cirv.life';

    if (type === 'renter') {
      subject = `Your Tesla Rental is Complete`;
      html = `
        <h1>Check-out Successful</h1>
        <p>Hello ${recipientName},</p>
        <p>You have successfully completed your car rental check-out!</p>
        <h2>Rental Details:</h2>
        <ul>
          <li>Car: ${carString}</li>
          <li>Dates: ${dateString}</li>
          ${milesDriven !== null ? `<li>Miles Driven: ${milesDriven.toLocaleString()} miles</li>` : ''}
        </ul>
        <div style="background-color: #f4f4f9; padding: 15px; margin: 20px 0; border-left: 4px solid #0070f3;">
          <h3 style="margin-top: 0; color: #0070f3;">Thank You!</h3>
          <p>We hope you enjoyed your Tesla experience. Your cooperation in completing both check-in and check-out processes helps us maintain a high-quality service for all members.</p>
        </div>
        <p>We'd love to hear about your experience. Consider leaving a review to help other members of the Cirvspot community.</p>
        <a href="${APP_URL}/bookings" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px;">
          View Your Bookings
        </a>
      `;
    } else if (type === 'owner') {
      subject = `Your Tesla Rental has been Checked Out`;
      html = `
        <h1>Check-out Completed</h1>
        <p>Hello ${recipientName},</p>
        <p>${privacyFormattedOtherParty} has successfully checked out after their trip with your ${carString}.</p>
        <h2>Rental Details:</h2>
        <ul>
          <li>Car: ${carString}</li>
          <li>Dates: ${dateString}</li>
          ${milesDriven !== null ? `<li>Miles Driven: ${milesDriven.toLocaleString()} miles</li>` : ''}
        </ul>
        <p>You can now inspect your vehicle and view the checkout photos in your dashboard. If there are any issues with the condition of the vehicle, please report them within 24 hours.</p>
        <a href="${APP_URL}/bookings" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px;">
          View Booking Details
        </a>
      `;
    } else {
      console.error('Invalid email type:', type);
      return new Response(
        JSON.stringify({ error: 'Invalid email type' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    console.log(`Sending ${type} email to ${recipientEmail}`);
    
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
