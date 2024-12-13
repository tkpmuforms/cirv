import { BrowserRouter as Router } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { SessionContextProvider } from "@supabase/auth-helpers-react";
import "./App.css";
import Navbar from "./components/Navbar";
import AppRoutes from "./AppRoutes";

const queryClient = new QueryClient();

function App() {
  return (
    <SessionContextProvider supabaseClient={supabase}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <div className="min-h-screen bg-background">
              <Navbar />
              <main className="container mx-auto px-4 pt-20 pb-8">
                <AppRoutes />
              </main>
              <Toaster position="top-center" expand={true} richColors />
            </div>
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    </SessionContextProvider>
  );
}

export default App;