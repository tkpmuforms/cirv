
import { supabase } from "@/lib/supabase";

export const sendBookingDecisionEmail = async (bookingData: any, type: 'booking_decision' | 'new_booking' | 'booking_received', decision?: 'confirmed' | 'rejected' | 'confirming-insurance') => {
    try {
       const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
         body: {
           type,
           bookingId: bookingData.id,
           recipientEmail: bookingData.recipient,
           carDetails: {
             make: bookingData?.make,
             model: bookingData?.model,
             year: bookingData?.year,
             vin: bookingData?.vin
           },
           dates: {
             start: bookingData.startDate,
             end: bookingData.endDate
           },
           recipientName: bookingData.recipientName || 'User',
           otherPartyName: bookingData.senderName || 'Car Owner',
           decision,
           insuranceOption: bookingData.insuranceOption || 'own',
           totalCredits: bookingData.totalCredits || 0
         }
       });
   
       if (emailError) {
         console.error('Error sending decision email:', emailError);
       }
     } catch (error) {
       console.error('Error invoking email function:', error);
     }
   };
