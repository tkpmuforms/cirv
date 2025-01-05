import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Car, Plane } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { usePlaid } from "@/hooks/usePlaid";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

export const TodoCards = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { startVerification, ready, isVerifying } = usePlaid();

  const { data: profile, refetch } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: carAvailability } = useQuery({
    queryKey: ['car-availability', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cars')
        .select('id, car_availability(*)')
        .eq('profile_id', user?.id);
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const handleEmailVerification = async () => {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user?.email,
      });
      
      if (error) throw error;
      
      toast.success("Verification email sent! Please check your inbox.");
    } catch (error) {
      console.error('Error sending verification email:', error);
      toast.error("Failed to send verification email. Please try again.");
    }
  };

  if (!user) return null;

  const todos = [
    {
      id: 'profile',
      title: 'Complete your travel profile',
      description: 'Helps show your personality and reliability within the community',
      icon: Plane,
      action: 'Update Now',
      completed: profile?.avatar_url && profile?.display_name && profile?.phone_number,
      onClick: () => navigate('/profile')
    },
    {
      id: 'identity',
      title: 'Verify identity',
      description: 'Complete your identity verification to unlock all features',
      icon: CheckCircle,
      action: isVerifying ? 'Verifying...' : 'Verify Now',
      completed: profile?.identity_verified,
      onClick: startVerification,
      disabled: isVerifying || !ready
    },
    {
      id: 'car',
      title: 'List your first car',
      description: 'Add an eligible car and earn instant credits you can use towards rides!',
      icon: Car,
      action: 'Check Eligibility',
      completed: carAvailability?.length > 0,
      onClick: () => navigate('/list-car')
    }
  ];

  const incompleteTodos = todos.filter(todo => !todo.completed);
  
  if (incompleteTodos.length === 0) return null;

  const progress = ((todos.length - incompleteTodos.length) / todos.length) * 100;

  const TodoIcon = incompleteTodos[0].icon;

  return (
    <Alert className="mb-8 bg-gradient-to-r from-primary-light to-white border-l-4 border-l-primary-accent">
      <AlertTitle className="text-primary font-medium text-sm sm:text-base mb-4">
        Before anything, complete your next steps...
      </AlertTitle>
      
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <AlertTitle className="text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <TodoIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary-accent flex-shrink-0" />
                <span className="font-medium">{incompleteTodos[0].title}</span>
              </div>
            </AlertTitle>
            
            <AlertDescription className="text-xs sm:text-sm text-gray-600">
              {incompleteTodos[0].description}
            </AlertDescription>
          </div>
          
          <Button 
            variant="link" 
            className="font-medium text-primary hover:text-primary-accent text-sm sm:text-base whitespace-nowrap px-0"
            onClick={incompleteTodos[0].onClick}
            disabled={incompleteTodos[0].disabled}
          >
            {incompleteTodos[0].action}
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-3">
        <Progress value={progress} className="h-1.5" />
      </div>
    </Alert>
  );
};