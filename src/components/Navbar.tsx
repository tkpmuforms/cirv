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
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  LogOut, 
  UserCircle, 
  Car, 
  Wallet, 
  BadgeCheck, 
  Calendar,
  Key,
  ShieldCheck,
  Share,
  MessageSquare,
  FileText,
  UserX,
  Globe
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const { data: profile } = useQuery({
    queryKey: ['navbar-profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance, display_name, avatar_url, identity_verified, about, phone_number')
        .eq('id', user?.id)
        .maybeSingle();
      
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

  const creditBalance = Math.floor(profile?.credit_balance || 0);
  const displayName = profile?.display_name || user?.email?.split("@")[0] || "User";
  const avatarUrl = profile?.avatar_url;

  return (
    <nav className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Left side - Logo and App Name */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <img 
                src="/logo-new.svg" 
                alt="Cirvspot Logo" 
                className="hidden sm:block h-8 w-auto transform transition-transform hover:scale-105"
              />
              <img 
                src="/logo-new.svg" 
                alt="Cirvspot Icon" 
                className="block sm:hidden h-8 w-16 transform transition-transform hover:scale-105"
              />
            </Link>
          </div>

          {/* Right side - Navigation Links */}
          <div className="flex items-center space-x-4 sm:space-x-8">
            <Link
              to="/"
              className="hidden sm:block text-primary hover:text-primary-accent transition-colors text-sm sm:text-base"
            >
              Explore
            </Link>
            <Link
              to="/"
              className="block sm:hidden text-primary hover:text-primary-accent transition-colors text-xs sm:text-base"
            >
              Explore
            </Link>
            <Link
              to="https://criv-website.lovable.app/"
              target="_blank"
              className="hidden sm:block text-primary hover:text-primary-accent transition-colors text-sm sm:text-base"
            >
              How it works
            </Link>
            <Link
              to="https://criv-website.lovable.app/"
              target="_blank"
              className="block sm:hidden text-primary hover:text-primary-accent transition-colors text-xs sm:text-base"
            >
              How it works
            </Link>
            {user ? (
              <>
                <Link
                  to="/bookings"
                  className="text-primary hover:text-primary-accent transition-colors text-sm sm:text-base hidden sm:inline-block"
                >
                  Rides
                </Link>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center px-3 py-1.5 bg-gradient-to-r from-primary to-primary-accent rounded-full text-white font-medium text-sm">
                        <Wallet className="w-4 h-4 mr-2 hidden sm:inline-block" />
                        <span>{creditBalance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")} <span className="hidden sm:inline-block">Credits</span></span>
                      </div>
                    </TooltipTrigger>
                  </Tooltip>
                </TooltipProvider>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className="flex items-center space-x-2 cursor-pointer">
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
                    className="w-56 bg-white border border-gray-100 shadow-lg rounded-md py-1"
                  >
                    <DropdownMenuItem 
                      className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm sm:hidden"
                      onClick={() => navigate('/bookings')}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      Rides
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm"
                      onClick={() => navigate('/my-cars')}
                    >
                      <Car className="mr-2 h-4 w-4" />
                      Manage Cars
                    </DropdownMenuItem>

                    {/* Account Section */}
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-4 py-2 text-xs font-semibold text-gray-500">Account</DropdownMenuLabel>
                      <DropdownMenuItem 
                        className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm"
                        onClick={() => navigate('/profile')}
                      >
                        <Globe className="mr-2 h-4 w-4" />
                        Public Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm"
                        onClick={() => navigate('/account-information')}
                      >
                        <UserCircle className="mr-2 h-4 w-4" />
                        Account Information
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm">
                        <Key className="mr-2 h-4 w-4" />
                        Password
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm">
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Verification
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm">
                        <Share className="mr-2 h-4 w-4" />
                        Share profile
                      </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator className="my-1 border-gray-100" />

                    {/* Support & About Section */}
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-4 py-2 text-xs font-semibold text-gray-500">Support & About</DropdownMenuLabel>
                      <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        File a claim
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Report a problem
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 px-4 py-2 text-sm">
                        <FileText className="mr-2 h-4 w-4" />
                        Terms and Policies
                      </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator className="my-1 border-gray-100" />

                    {/* Leave Cirvspot Community Section */}
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-4 py-2 text-xs font-semibold text-gray-500">Leave Cirvspot Community</DropdownMenuLabel>
                      <DropdownMenuItem className="cursor-pointer hover:bg-red-50 px-4 py-2 text-sm text-red-600">
                        <UserX className="mr-2 h-4 w-4" />
                        Deactivate account
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer hover:bg-red-50 px-4 py-2 text-sm text-red-600">
                        <UserX className="mr-2 h-4 w-4" />
                        Delete account
                      </DropdownMenuItem>
                    </DropdownMenuGroup>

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