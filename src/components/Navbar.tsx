import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Settings, LogOut, UserCircle, Car, Wallet, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleListCarClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to list your car");
      navigate("/login");
      return;
    }
    navigate("/list-car");
  };

  const handleBack = () => {
    navigate(-1);
  };

  const creditBalance = Math.floor(profile?.credit_balance || 0);

  return (
    <nav className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Left side - Back Button and Logo */}
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBack}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <Link to="/" className="flex items-center space-x-2">
              <div className="relative h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary-accent flex items-center justify-center transform transition-transform hover:scale-105">
                <span className="text-white font-bold text-xl">C</span>
                <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-primary-accent rounded-full border-2 border-white" />
              </div>
              <span className="text-xl font-semibold text-primary tracking-tight">
                cirv
              </span>
            </Link>
          </div>

          {/* Right side - Navigation Links */}
          <div className="flex items-center space-x-8">
            <Link
              to="/"
              className="text-primary hover:text-primary-accent transition-colors"
            >
              Explore
            </Link>
            <a
              href="/list-car"
              onClick={handleListCarClick}
              className="text-primary hover:text-primary-accent transition-colors cursor-pointer"
            >
              List your car
            </a>
            {user ? (
              <>
                <Link
                  to="/bookings"
                  className="text-primary hover:text-primary-accent transition-colors"
                >
                  My bookings
                </Link>
                {/* Credit Balance Display with Tooltip */}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center px-3 py-1.5 bg-gradient-to-r from-primary to-primary-accent rounded-full text-white font-medium">
                        <Wallet className="w-4 h-4 mr-2" />
                        <span>{creditBalance}</span>
                      </div>
                    </TooltipTrigger>
                    {creditBalance === 0 && (
                      <TooltipContent>
                        <p>List your car to gain credits after someone books</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center space-x-2 focus:outline-none">
                    <div className="flex items-center space-x-2">
                      <Avatar>
                        <AvatarImage src={user.user_metadata?.avatar_url} />
                        <AvatarFallback>
                          {user.email?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">
                        {user.user_metadata?.full_name || user.email?.split("@")[0]}
                      </span>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem className="cursor-pointer">
                      <UserCircle className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="cursor-pointer"
                      onClick={() => navigate('/my-cars')}
                    >
                      <Car className="mr-2 h-4 w-4" />
                      My Cars
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-red-600">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-primary hover:text-primary-accent transition-colors"
                >
                  Sign in
                </Link>
                <Link to="/signup">
                  <Button>Sign up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;