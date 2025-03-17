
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
import { PrivateRoute } from "@/components/PrivateRoute";
import { AccountInformation } from "./components/account/AccountInformation";
import { UserPreview } from "./components/profile/UserPreview";
import TermsAndPolicies from "./pages/TermsAndPolicies";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="container mx-auto px-4 pt-20">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/terms-and-policies" element={<TermsAndPolicies />} />
              
              {/* Protected Routes */}
              <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
              <Route path="/profile/:id" element={<UserPreview />} />
              <Route path="/account-information" element={<PrivateRoute><AccountInformation /></PrivateRoute>} />
              <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
              <Route path="/list-car" element={<PrivateRoute><CarListingForm /></PrivateRoute>} />
              <Route path="/bookings" element={<PrivateRoute><MyBookings /></PrivateRoute>} />
              <Route path="/bookings/:id" element={<PrivateRoute><BookingDetails /></PrivateRoute>} />
              <Route path="/cars/:id" element={<PrivateRoute><CarDetails /></PrivateRoute>} />
              <Route path="/my-cars" element={<PrivateRoute><MyCars /></PrivateRoute>} />
            </Routes>
          </div>
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}
