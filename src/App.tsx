import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Home from "@/pages/Home";
import Profile from "@/pages/Profile";
import CarImageUpload from "@/components/CarImageUpload"; // Assuming this is also part of your routes
import OtherComponent from "@/pages/OtherComponent"; // Example for other components

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/upload" element={<CarImageUpload />} /> {/* Example route for image upload */}
            <Route path="/other" element={<OtherComponent />} /> {/* Example for other routes */}
          </Routes>
        </div>
      </div>
    </Router>
  );
}
