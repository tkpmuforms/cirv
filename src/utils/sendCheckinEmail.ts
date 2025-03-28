
import { supabase } from "@/lib/supabase";
import { formatName } from "./formatName";

export const sendCheckinEmail = async (
  bookingData: {
    id: string;
    carId: string;
    make: string;
    model: string;
    year: number;
    startDate: string;
    endDate: string;
    totalCredits: number;
    carOwnerId: string;
    renterId: string;
    renterName?: string;
    ownerName?: string;
    renterEmail?: string;
    ownerEmail?: string;
  }
) => {
  try {
    // If we don't have the emails, fetch them
    let renterEmail = bookingData.renterEmail;
    let ownerEmail = bookingData.ownerEmail;
    let renterName = bookingData.renterName;
    let ownerName = bookingData.ownerName;

    if (!renterEmail) {
      const { data: renterData } = await supabase.functions.invoke('get-user-by-id', {
        body: { userId: bookingData.renterId }
      });
      renterEmail = renterData.email;
    }

    if (!ownerEmail) {
      const { data: ownerData } = await supabase.functions.invoke('get-user-by-id', {
        body: { userId: bookingData.carOwnerId }
      });
      ownerEmail = ownerData.email;
    }

    // Fetch names if not provided
    if (!renterName || !ownerName) {
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, display_name')
        .in('id', [bookingData.renterId, bookingData.carOwnerId]);
      
      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      } else if (profilesData) {
        const renterProfile = profilesData.find(p => p.id === bookingData.renterId);
        const ownerProfile = profilesData.find(p => p.id === bookingData.carOwnerId);
        
        renterName = renterProfile?.display_name || 'Renter';
        ownerName = ownerProfile?.display_name || 'Owner';
      }
    }

    // Send email to renter
    const { error: renterEmailError } = await supabase.functions.invoke('send-checkin-email', {
      body: {
        type: 'renter',
        recipientEmail: renterEmail,
        recipientName: renterName,
        carDetails: {
          make: bookingData.make,
          model: bookingData.model,
          year: bookingData.year
        },
        bookingDates: {
          start: bookingData.startDate,
          end: bookingData.endDate
        },
        otherPartyName: ownerName
      }
    });

    if (renterEmailError) {
      console.error('Error sending check-in email to renter:', renterEmailError);
    }

    // Send email to owner
    const { error: ownerEmailError } = await supabase.functions.invoke('send-checkin-email', {
      body: {
        type: 'owner',
        recipientEmail: ownerEmail,
        recipientName: ownerName,
        carDetails: {
          make: bookingData.make,
          model: bookingData.model,
          year: bookingData.year
        },
        bookingDates: {
          start: bookingData.startDate,
          end: bookingData.endDate
        },
        otherPartyName: renterName,
        creditsAmount: bookingData.totalCredits
      }
    });

    if (ownerEmailError) {
      console.error('Error sending check-in email to owner:', ownerEmailError);
    }

    return { success: true };
  } catch (error) {
    console.error('Error sending check-in emails:', error);
    return { success: false, error };
  }
};
