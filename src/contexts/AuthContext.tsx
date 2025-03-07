
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User, AuthError } from "@supabase/supabase-js";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for changes on auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const previousUser = user;
      const currentUser = session?.user ?? null;
      
      // If user changed (including null changes), reset relevant cache
      if (previousUser?.id !== currentUser?.id) {
        // Clear previous user's data from cache if logging out or switching users
        if (previousUser) {
          queryClient.invalidateQueries({ queryKey: ['credit-balance', previousUser.id] });
          queryClient.invalidateQueries({ queryKey: ['profile', previousUser.id] });
        }
        
        setUser(currentUser);
        
        // Prefetch new user's data if logging in
        if (currentUser) {
          queryClient.prefetchQuery({
            queryKey: ['credit-balance', currentUser.id],
            queryFn: async () => {
              const { data } = await supabase
                .from('profiles')
                .select('credit_balance')
                .eq('id', currentUser.id)
                .maybeSingle();
              return data?.credit_balance ?? 0;
            }
          });
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [user, queryClient]);

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    
    if (error) {
      console.error("Signup error:", error);
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.error("Signin error:", error);
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    
    if (error) {
      console.error("Google signin error:", error);
      throw error;
    }
  };

  const signOut = async () => {
    // Clear all user-related queries before signing out
    if (user) {
      queryClient.invalidateQueries({ queryKey: ['credit-balance'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['hosted-bookings'] });
    }
    
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Signout error:", error);
      throw error;
    }
    
    // After signout, reset the entire cache to ensure no data bleeding between users
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
