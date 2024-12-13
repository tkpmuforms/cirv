import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Home from "@/pages/Home";
import Profile from "@/pages/Profile";
import { CarImageUpload } from "@/components/CarImageUpload"; // Fixed: Using named import

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/upload" element={<CarImageUpload />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}