import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";

const Root = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default Root;