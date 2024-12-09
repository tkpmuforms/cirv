import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CarDetails from "./pages/CarDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MyCars from "./pages/MyCars";
import MyBookings from "./pages/MyBookings";
import EditBooking from "./pages/EditBookings";
import BookingDetails from "./pages/BookingDetails";
import Checkout from "./pages/Checkout";
import { CarListingForm } from "./components/CarListingForm";
import { CarReviewForm } from "./components/CarReviewForm";

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cars/:id" element={<CarDetails />} />
      <Route path="/cars/:id/edit" element={<CarReviewForm />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/my-cars" element={<MyCars />} />
      <Route path="/list-car" element={<CarListingForm />} />
      <Route path="/bookings" element={<MyBookings />} />
      <Route path="/bookings/:id" element={<BookingDetails />} />
      <Route path="/bookings/:id/edit" element={<EditBooking />} />
      <Route path="/checkout" element={<Checkout />} />
    </Routes>
  );
};