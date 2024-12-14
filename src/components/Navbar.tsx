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
import { Settings, LogOut, UserCircle, Car, Wallet, BadgeCheck } from "lucide-react";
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
        .select('credit_balance, display_name, avatar_url, identity_verified')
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
      navigate("/");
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

  const creditBalance = Math.floor(profile?.credit_balance || 0);
  const displayName = profile?.display_name || user?.email?.split("@")[0] || "User";
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url;

  return (
    <nav className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Left side - Logo and App Name */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="relative h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary-accent flex items-center justify-center transform transition-transform hover:scale-105">
                <span className="text-white font-bold text-xl">C</span>
                <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-primary-accent rounded-full border-2 border-white" />
              </div>
              <span className="text-xl font-semibold text-primary tracking-tight hidden sm:inline">
                cirv
              </span>
            </Link>
          </div>

          {/* Right side - Navigation Links */}
          <div className="flex items-center space-x-4 sm:space-x-8">
            <Link
              to="/"
              className="text-primary hover:text-primary-accent transition-colors text-sm sm:text-base"
            >
              Explore
            </Link>
            <a
              href="/list-car"
              onClick={handleListCarClick}
              className="text-primary hover:text-primary-accent transition-colors cursor-pointer text-sm sm:text-base"
            >
              List your car
            </a>
            {user ? (
              <>
                <Link
                  to="/bookings"
                  className="text-primary hover:text-primary-accent transition-colors text-sm sm:text-base"
                >
                  My bookings
                </Link>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center px-3 py-1.5 bg-gradient-to-r from-primary to-primary-accent rounded-full text-white font-medium text-sm">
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
                  <DropdownMenuTrigger className="focus:outline-none">
                    <div className="flex items-center space-x-2">
                      <div className="relative">
                        <Avatar>
                          <AvatarImage src={avatarUrl} />
                          <AvatarFallback>
                            {displayName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {profile?.identity_verified && (
                          <div className="absolute -bottom-1 -right-1">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <BadgeCheck className="h-5 w-5 text-primary-accent fill-white" />
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Verified User</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        )}
                      </div>
                      <span className="text-sm font-medium hidden sm:inline">
                        {displayName}
                      </span>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="end" 
                    className="w-48 bg-white border border-gray-100 shadow-lg rounded-md py-1"
                  >
                    <DropdownMenuItem 
                      className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm"
                      onClick={() => navigate('/profile')}
                    >
                      <UserCircle className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm"
                      onClick={() => navigate('/my-cars')}
                    >
                      <Car className="mr-2 h-4 w-4" />
                      My Cars
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1 border-gray-100" />
                    <DropdownMenuItem 
                      onClick={handleSignOut} 
                      className="cursor-pointer hover:bg-red-50 px-4 py-2 text-sm text-red-600"
                    >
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
                  className="text-primary hover:text-primary-accent transition-colors text-sm sm:text-base"
                >
                  Sign in
                </Link>
                <Link to="/signup">
                  <Button className="text-sm sm:text-base">Sign up</Button>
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