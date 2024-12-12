import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { PrivateRoute } from "@/components/PrivateRoute";
import Index from "./pages/Index";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Navbar from "./components/Navbar";
import { CarListingForm } from "./components/CarListingForm";
import MyCars from "./pages/MyCars";
import MyBookings from "./pages/MyBookings";
import CarDetails from "./pages/CarDetails";
import EditBooking from "./pages/EditBooking";
import BookingDetails from "./pages/BookingDetails";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

const App = () => {
  return (
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <div className="min-h-screen">
                <Navbar />
                <div className="pt-16">
                  <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<Index />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/cars/:id" element={<CarDetails />} />

                    {/* Protected routes */}
                    <Route
                      path="/checkout"
                      element={
                        <PrivateRoute>
                          <Checkout />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/list-car"
                      element={
                        <PrivateRoute>
                          <CarListingForm />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/my-cars"
                      element={
                        <PrivateRoute>
                          <MyCars />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/bookings"
                      element={
                        <PrivateRoute>
                          <MyBookings />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/bookings/:id/edit"
                      element={
                        <PrivateRoute>
                          <EditBooking />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/bookings/:id"
                      element={
                        <PrivateRoute>
                          <BookingDetails />
                        </PrivateRoute>
                      }
                    />
                  </Routes>
                </div>
              </div>
            </BrowserRouter>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </React.StrictMode>
  );
};

export default App;