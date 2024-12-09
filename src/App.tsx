import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { CarDetails } from "./pages/CarDetails";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { MyCars } from "./pages/MyCars";
import { MyBookings } from "./pages/MyBookings";
import { EditBooking } from "./pages/EditBooking";
import { BookingDetails } from "./pages/BookingDetails";
import { Checkout } from "./pages/Checkout";
import { CarListingForm } from "./components/CarListingForm";
import { CarReviewForm } from "./components/CarReviewForm";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cars/:id" element={<CarDetails />} />
            <Route path="/cars/:id/edit" element={<CarReviewForm />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/my-cars" element={<MyCars />} />
            <Route path="/my-cars/new" element={<CarListingForm />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/bookings/:id" element={<BookingDetails />} />
            <Route path="/bookings/:id/edit" element={<EditBooking />} />
            <Route path="/checkout" element={<Checkout />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;