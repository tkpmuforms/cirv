
import { Resend } from 'npm:resend';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CheckinEmailRequest {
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
  creditsAmount?: number;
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
    
    console.log('Received request data:', JSON.stringify(requestData, null, 2));
    
    const {
      type,
      recipientEmail,
      recipientName,
      carDetails,
      bookingDates,
      otherPartyName,
      creditsAmount,
    } = requestData as CheckinEmailRequest;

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
      subject = 'Yout Tesla Check-in is Complete';
      html = `
        <h1>Check-in Successful</h1>
        <p>Hello ${recipientName},</p>
        <p>You have successfully checked in for your car rental!</p>
        <h2>Rental Details:</h2>
        <ul>
          <li>Car: ${carString}</li>
          <li>Dates: ${dateString}</li>
        </ul>
        <p>Please remember to keep in touch with ${privacyFormattedOtherParty} (the car owner) if you have any questions or need assistance during your rental period.</p>
        <div style="background-color: #f4f4f9; padding: 15px; margin: 20px 0; border-left: 4px solid #0070f3;">
          <h3 style="margin-top: 0; color: #0070f3;">Important Reminders</h3>
          <h5 style="margin-top: 0; color: #444;">Following the rules keeps you in good standing within the Cirvspot Community.</h5>
          <ul>
            <li>Return the car with the same charge level as when you received it</li>
            <li>Be sure to complete the check-out process within 24 hours after the end of your rental</li>
            <li>Report any issues to the car owner immediately</li>
          </ul>
        </div>
        <p>Enjoy your ride!</p>
        <a href="${APP_URL}/bookings" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Your Booking
        </a>
      `;
    } else if (type === 'owner') {
      subject = 'Yout Tesla Has Been Checked In';
      html = `
        <h1>Check-in Completed</h1>
        <p>Hello ${recipientName},</p>
        <p>${privacyFormattedOtherParty} has successfully checked in and started their trip with your ${carString}.</p>
        <h2>Rental Details:</h2>
        <ul>
          <li>Car: ${carString}</li>
          <li>Dates: ${dateString}</li>
        </ul>
        <div style="background-color: #f4f4f9; padding: 15px; margin: 20px 0; border-left: 4px solid #22c55e;">
          <h3 style="margin-top: 0; color: #22c55e;">Credits Added</h3>
          <p>Good news! <strong>${creditsAmount} credits</strong> have been added to your balance for this rental.</p>
          <p>Your credits can be used for your future rentals.</p>
        </div>
        <p>We recommend keeping in touch with your renter in case they have any questions during their trip.</p>
        <a href="${APP_URL}/bookings" 
           style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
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

    console.log('Email sent successfully:', data);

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
