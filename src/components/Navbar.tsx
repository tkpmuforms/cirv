import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Left side - Logo and App Name */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <img
                src="/placeholder.svg"
                alt="CarShare Swapper Logo"
                className="h-8 w-8"
              />
              <span className="text-xl font-semibold text-primary">
                CarShare Swapper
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
            <Link
              to="/bookings"
              className="text-primary hover:text-primary-accent transition-colors"
            >
              My bookings
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;