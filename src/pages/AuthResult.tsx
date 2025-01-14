import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const AuthResult = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const verificationStatus = searchParams.get('verification_status');
    const bookingId = searchParams.get('booking_id');
    
    if (verificationStatus) {
      if (verificationStatus === 'success') {
        toast.success('Insurance verification successful');
      } else {
        toast.error('Insurance verification failed');
      }
    }

    console.log(searchParams.toString());
    console.log(verificationStatus);
    return

    // Redirect back to the booking details page if we have a booking ID
    if (bookingId) {
      navigate(`/bookings/${bookingId}`);
    } else {
      navigate('/bookings'); // Fallback to bookings list
    }
  }, [searchParams, navigate]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
};

export default AuthResult;