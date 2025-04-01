
import { supabase } from "@/lib/supabase";

export const sendCheckoutEmail = async (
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
    finalOdometer?: number;
    initialOdometer?: number;
  }
) => {
  try {
    // If we don't have the emails, fetch them
    let renterEmail = bookingData.renterEmail;
    let ownerEmail = bookingData.ownerEmail;
    let renterName = bookingData.renterName;
    let ownerName = bookingData.ownerName;

    if (!renterEmail || !ownerEmail || !renterName || !ownerName) {
      // Fetch user emails if not provided
      if (!renterEmail) {
        const { data: renterData, error: renterError } = await supabase.functions.invoke('get-user-by-id', {
          body: { userId: bookingData.renterId }
        });
        
        if (renterError) {
          console.error('Error fetching renter data:', renterError);
          return { success: false, error: renterError };
        }
        
        renterEmail = renterData.email;
      }

      if (!ownerEmail) {
        const { data: ownerData, error: ownerError } = await supabase.functions.invoke('get-user-by-id', {
          body: { userId: bookingData.carOwnerId }
        });
        
        if (ownerError) {
          console.error('Error fetching owner data:', ownerError);
          return { success: false, error: ownerError };
        }
        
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
          return { success: false, error: profilesError };
        } 
        
        if (profilesData) {
          const renterProfile = profilesData.find(p => p.id === bookingData.renterId);
          const ownerProfile = profilesData.find(p => p.id === bookingData.carOwnerId);
          
          renterName = renterProfile?.display_name || 'Renter';
          ownerName = ownerProfile?.display_name || 'Owner';
        }
      }
    }

    if (!renterEmail || !ownerEmail) {
      console.error('Failed to get renter or owner email');
      return { success: false, error: 'Missing email addresses' };
    }

    console.log('Sending check-out email to renter:', renterEmail);
    
    // Calculate miles driven if we have both odometer readings
    const milesDriven = bookingData.finalOdometer && bookingData.initialOdometer 
      ? bookingData.finalOdometer - bookingData.initialOdometer 
      : null;

    // Send email to renter
    const { data: renterEmailData, error: renterEmailError } = await supabase.functions.invoke('send-checkout-email', {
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
        otherPartyName: ownerName,
        milesDriven
      }
    });

    if (renterEmailError) {
      console.error('Error sending check-out email to renter:', renterEmailError);
      return { success: false, error: renterEmailError };
    }
    
    console.log('Renter email sent successfully:', renterEmailData);
    console.log('Sending check-out email to owner:', ownerEmail);

    // Send email to owner
    const { data: ownerEmailData, error: ownerEmailError } = await supabase.functions.invoke('send-checkout-email', {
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
        milesDriven
      }
    });

    if (ownerEmailError) {
      console.error('Error sending check-out email to owner:', ownerEmailError);
      return { success: false, error: ownerEmailError };
    }
    
    console.log('Owner email sent successfully:', ownerEmailData);

    return { success: true, renterEmailData, ownerEmailData };
  } catch (error) {
    console.error('Error sending check-out emails:', error);
    return { success: false, error };
  }
};
