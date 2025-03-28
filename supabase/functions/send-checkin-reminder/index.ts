import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'npm:resend';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailDetails {
  carDetails: { make: string; model: string; year: number };
  startDate: string;
  endDate: string;
  renterName: string;
  renterEmail: string;
  ownerName: string;
  ownerEmail: string;
  deadline: Date;
  bookingId: string;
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

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resend = new Resend(Deno.env.get('RESEND_API_KEY'));
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const appUrl = Deno.env.get('APP_URL') ?? '';
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get all confirmed bookings that start within the next 24 hours
    const now = new Date();
    const oneDayFromNow = new Date(now);
    oneDayFromNow.setHours(oneDayFromNow.getHours() + 24);
    
    // Format dates to ISO string for query
    const nowIso = now.toISOString();
    const oneDayFromNowIso = oneDayFromNow.toISOString();
    
    // Query for bookings that:
    // 1. Are confirmed
    // 2. Start in the next 24 hours
    // 3. Have not been checked in yet
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        id,
        car_id,
        profile_id,
        start_date,
        end_date,
        cars!bookings_car_id_fkey (
          make,
          model,
          year,
          profile_id,
          profiles!cars_profile_id_fkey (
            display_name
          )
        ),
        profiles!bookings_profile_id_fkey (
          display_name
        )
      `)
      .eq('status', 'confirmed')
      .is('checked_in_at', null)
      .gte('start_date', nowIso)
      .lte('start_date', oneDayFromNowIso);
    
    if (error) {
      throw error;
    }
    
    // Send emails for each booking
    const emailPromises = bookings.map(async (booking) => {
      try {
        // Calculate check-in deadline (12 hours after start time)
        const startDate = new Date(booking.start_date);
        const deadline = new Date(startDate);
        deadline.setHours(deadline.getHours() + 12);
        
        // Get emails for renter and owner
        const { data: renterEmail } = await supabase.functions.invoke('get-user-by-id', {
          body: { userId: booking.profile_id }
        });
        
        const { data: ownerEmail } = await supabase.functions.invoke('get-user-by-id', {
          body: { userId: booking.cars.profile_id }
        });
        
        if (!renterEmail?.email || !ownerEmail?.email) {
          console.error(`Could not find emails for booking ${booking.id}`);
          return;
        }
        
        // Format names for privacy
        // When sending to renter, format owner's name for privacy
        // When sending to owner, format renter's name for privacy
        const renterName = booking.profiles.display_name || 'Renter';
        const ownerName = booking.cars.profiles.display_name || 'Owner';
        
        const emailDetails: EmailDetails = {
          carDetails: {
            make: booking.cars.make,
            model: booking.cars.model,
            year: booking.cars.year
          },
          startDate: booking.start_date,
          endDate: booking.end_date,
          renterName: renterName,
          renterEmail: renterEmail.email,
          ownerName: ownerName,
          ownerEmail: ownerEmail.email,
          deadline,
          bookingId: booking.id
        };
        
        // Send email to renter
        await sendCheckinReminderEmail(resend, emailDetails, 'renter', appUrl);
        
        // Send email to owner
        await sendCheckinReminderEmail(resend, emailDetails, 'owner', appUrl);
        
        return booking.id;
      } catch (error) {
        console.error(`Error processing email for booking ${booking.id}:`, error);
        return null;
      }
    });
    
    const results = await Promise.all(emailPromises);
    const sentEmailCount = results.filter(Boolean).length;
    
    return new Response(
      JSON.stringify({ 
        message: `Sent ${sentEmailCount} check-in reminder emails` 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error sending check-in reminder emails:', error);
    
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function sendCheckinReminderEmail(
  resend: Resend, 
  details: EmailDetails, 
  recipient: 'renter' | 'owner',
  appUrl: string
) {
  const {
    carDetails,
    startDate,
    renterName,
    renterEmail,
    ownerName,
    ownerEmail,
    deadline,
    bookingId
  } = details;
  
  const carString = `${carDetails.year} ${carDetails.make} ${carDetails.model}`;
  const startFormatted = new Date(startDate).toLocaleString();
  const deadlineFormatted = deadline.toLocaleString();
  
  const isRenter = recipient === 'renter';
  const toEmail = isRenter ? renterEmail : ownerEmail;
  const toName = isRenter ? renterName : ownerName;
  
  // Format the other party's name for privacy
  // Recipient sees their own name normally but other party's name should be privacy-formatted
  const otherPartyName = isRenter 
    ? formatNameForPrivacy(ownerName) 
    : formatNameForPrivacy(renterName);
  
  const subject = isRenter 
    ? `Action Required: Check-in for your ${carString} booking` 
    : `${otherPartyName} will be checking in for their ${carString} booking soon`;
  
  let html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #0070f3; margin-top: 30px; margin-bottom: 15px;">Car Check-in Reminder</h1>
  `;
  
  if (isRenter) {
    html += `
      <p>Hello ${toName},</p>
      <p>Your booking for the ${carString} starts on ${startFormatted}.</p>
      <p><strong>Important:</strong> You must check in within 12 hours of your trip start time. Your check-in deadline is ${deadlineFormatted}.</p>
      <h2 style="margin-top: 25px; font-size: 18px;">Check-in Requirements:</h2>
      <ul>
        <li>Photos of your driver's license (front and back)</li>
        <li>Photos of all four sides of the car</li>
        <li>Photo of the odometer</li>
        <li>Photo of the car interior</li>
      </ul>
      <div style="margin: 30px 0;">
        <a href="${appUrl}/bookings/${bookingId}" 
          style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Complete Check-in
        </a>
      </div>
      <p>If you do not complete the check-in on time, you may lose access to the vehicle.</p>
    `;
  } else {
    html += `
      <p>Hello ${toName},</p>
      <p>${otherPartyName}'s booking for your ${carString} starts on ${startFormatted}.</p>
      <p>The renter is required to complete a check-in within 12 hours of the trip start time (by ${deadlineFormatted}).</p>
      <p>During check-in, they will upload photos of:</p>
      <ul>
        <li>Their driver's license</li>
        <li>All four sides of your car</li>
        <li>The odometer reading</li>
        <li>The car interior</li>
      </ul>
      <div style="margin: 30px 0;">
        <a href="${appUrl}/bookings/${bookingId}" 
          style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Booking
        </a>
      </div>
      <p>You'll be notified once the check-in is complete and you can view attachments under My Rentals section.</p>
    `;
  }
  
  html += `
      <p style="margin-top: 30px; color: #666; font-size: 14px;">Thank you for using Cirvspot!</p>
    </div>
  `;
  
  const { data, error } = await resend.emails.send({
    from: 'Cirvspot <notifications@cirv.life>',
    to: [toEmail],
    subject,
    html,
  });
  
  if (error) {
    console.error(`Error sending email to ${toEmail}:`, error);
    throw error;
  }
  
  return data;
}
