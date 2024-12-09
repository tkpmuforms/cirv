import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./contexts/AuthContext";
import { Toaster } from "./components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import Root from "./pages/Root";
import Home from "./pages/Home";
import Login from "./pages/Login";
import ListCar from "./pages/ListCar";
import CarDetails from "./pages/CarDetails";
import MyCars from "./pages/MyCars";
import CarAvailability from "./pages/CarAvailability";
import EditCar from "./pages/EditCar";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "list-car",
        element: <ListCar />,
      },
      {
        path: "cars/:id",
        element: <CarDetails />,
      },
      {
        path: "my-cars",
        element: <MyCars />,
      },
      {
        path: "cars/:id/availability",
        element: <CarAvailability />,
      },
      {
        path: "/cars/:id/edit",
        element: <EditCar />,
      },
    ],
  },
]);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster />
        <SonnerToaster position="top-center" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;