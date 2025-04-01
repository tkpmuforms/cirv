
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
    
    // Get all checked-in bookings that end within the next 2 hours
    const now = new Date();
    const twoHoursFromNow = new Date(now);
    twoHoursFromNow.setHours(twoHoursFromNow.getHours() + 2);
    
    // Format dates to ISO string for query
    const nowIso = now.toISOString();
    const twoHoursFromNowIso = twoHoursFromNow.toISOString();
    
    // Query for bookings that:
    // 1. Are checked in
    // 2. End in the next 2 hours
    // 3. Have not been checked out yet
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
      .eq('status', 'checked-in')
      .is('checked_out_at', null)
      .gte('end_date', nowIso)
      .lte('end_date', twoHoursFromNowIso);
    
    if (error) {
      throw error;
    }
    
    // Send emails for each booking
    const emailPromises = bookings.map(async (booking) => {
      try {
        // Calculate check-out deadline (end time of booking)
        const endDate = new Date(booking.end_date);
        const deadline = new Date(endDate);
        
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
        await sendCheckoutReminderEmail(resend, emailDetails, 'renter', appUrl);
        
        // Send email to owner
        await sendCheckoutReminderEmail(resend, emailDetails, 'owner', appUrl);
        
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
        message: `Sent ${sentEmailCount} check-out reminder emails` 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error sending check-out reminder emails:', error);
    
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function sendCheckoutReminderEmail(
  resend: Resend, 
  details: EmailDetails, 
  recipient: 'renter' | 'owner',
  appUrl: string
) {
  const {
    carDetails,
    endDate,
    renterName,
    renterEmail,
    ownerName,
    ownerEmail,
    deadline,
    bookingId
  } = details;
  
  const carString = `${carDetails.year} ${carDetails.make} ${carDetails.model}`;
  const endFormatted = new Date(endDate).toLocaleString();
  const deadlineFormatted = deadline.toLocaleString();
  
  const isRenter = recipient === 'renter';
  const toEmail = isRenter ? renterEmail : ownerEmail;
  const toName = isRenter ? renterName : ownerName;
  
  // Format the other party's name for privacy
  const otherPartyName = isRenter 
    ? formatNameForPrivacy(ownerName) 
    : formatNameForPrivacy(renterName);
  
  const subject = isRenter 
    ? `Action Required: Complete checkout for your ${carString} rental` 
    : `${otherPartyName} will be checking out of their ${carString} rental soon`;
  
  let html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #0070f3; margin-top: 30px; margin-bottom: 15px;">Car Check-out Reminder</h1>
  `;
  
  if (isRenter) {
    html += `
      <p>Hello ${toName},</p>
      <p>Your booking for the ${carString} is scheduled to end on ${endFormatted}.</p>
      <p><strong>Important:</strong> You must complete the check-out process before or at the end of your rental time.</p>
      <h2 style="margin-top: 25px; font-size: 18px;">Check-out Requirements:</h2>
      <ul>
        <li>Photos of all four sides of the car</li>
        <li>Photo of the odometer showing the ending mileage</li>
        <li>Photo of the car interior</li>
      </ul>
      <div style="margin: 30px 0;">
        <a href="${appUrl}/bookings/${bookingId}" 
          style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Complete Check-out
        </a>
      </div>
      <p>If you do not complete the check-out process, you may be charged additional fees.</p>
    `;
  } else {
    html += `
      <p>Hello ${toName},</p>
      <p>${otherPartyName}'s booking for your ${carString} is scheduled to end on ${endFormatted}.</p>
      <p>The renter is required to complete a check-out process at the end of their rental period.</p>
      <p>During check-out, they will upload photos of:</p>
      <ul>
        <li>All four sides of your car</li>
        <li>The final odometer reading</li>
        <li>The car interior</li>
      </ul>
      <div style="margin: 30px 0;">
        <a href="${appUrl}/bookings/${bookingId}" 
          style="background-color: #0070f3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Booking
        </a>
      </div>
      <p>You'll be notified once the check-out is complete and you can view attachments under My Rentals section.</p>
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
