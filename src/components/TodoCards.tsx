import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Mail, Car } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { usePlaid } from "@/hooks/usePlaid";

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
      id: 'profile',
      title: 'Complete your travel profile',
      description: 'Helps show your personality and reliability within the community',
      icon: Car,
      action: 'Update Now',
      completed: profile?.avatar_url && profile?.display_name && profile?.phone_number,
      onClick: () => navigate('/profile')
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

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-8">
      {incompleteTodos.map((todo) => (
        <Card key={todo.id} className="bg-card hover:bg-card-hover transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <todo.icon className="h-6 w-6 text-primary-accent shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">{todo.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{todo.description}</p>
                <Button 
                  onClick={todo.onClick}
                  variant="outline" 
                  className="w-full"
                  disabled={todo.disabled}
                >
                  {todo.action}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};