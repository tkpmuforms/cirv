import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const { user, signOut } = useAuth();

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
            <Link
              to="/list-car"
              className="text-primary hover:text-primary-accent transition-colors"
            >
              List your car
            </Link>
            {user ? (
              <>
                <Link
                  to="/bookings"
                  className="text-primary hover:text-primary-accent transition-colors"
                >
                  My bookings
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => signOut()}
                  className="text-primary hover:text-primary-accent transition-colors"
                >
                  Sign out
                </Button>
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