import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface CanopyVerificationProps {
  bookingId: string;
}

export const CanopyVerification = ({ bookingId }: CanopyVerificationProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const queryClient = useQueryClient();

  const handleVerification = async () => {
    setIsVerifying(true);
    try {
      const { error } = await supabase.functions.invoke('handle-insurance-verification', {
        body: { 
          bookingId,
          result: {
            status: 'verified',
            timestamp: new Date().toISOString()
          }
        }
      });

      if (error) throw error;

      toast.success("Insurance verification initiated");
      // Invalidate the booking query to trigger a refetch
      queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
    } catch (error) {
      console.error('Insurance verification error:', error);
      toast.error("Failed to verify insurance");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="mt-4">
      <Button 
        onClick={handleVerification}
        disabled={isVerifying}
        className="w-full"
      >
        {isVerifying ? "Verifying..." : "Verify Insurance"}
      </Button>
    </div>
  );
};