import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Profile from "@/pages/Profile";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import { AuthProvider } from "@/contexts/AuthContext";
import { CarListingForm } from "@/components/CarListingForm";
import MyBookings from "@/pages/MyBookings";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/sonner";
import CarDetails from "@/pages/CarDetails";
import MyCars from "@/pages/MyCars";
import Checkout from "./pages/Checkout";
import BookingDetails from "./pages/BookingDetails";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="container mx-auto px-4 pt-20">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/list-car" element={<CarListingForm />} />
              <Route path="/bookings" element={<MyBookings />} />
              <Route path="/bookings/:id" element={<BookingDetails />} />
              <Route path="/cars/:id" element={<CarDetails />} />
              <Route path="/my-cars" element={<MyCars />} />
            </Routes>
          </div>
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}
