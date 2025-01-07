import { useLocation } from "react-router-dom";
import { CheckoutContainer } from "@/components/checkout/CheckoutContainer";

interface CheckoutState {
  carDetails: {
    id: string;
    name: string;
    credits: number;
    make: string;
    model: string;
    year: number;
    bodyStyle: string;
  };
}

const Checkout = () => {
  const location = useLocation();
  const { carDetails } = (location.state as CheckoutState) || {
    carDetails: { id: "", name: "", credits: 0, make: "", model: "", year: 0 },
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4">
      <CheckoutContainer carDetails={carDetails} />
    </div>
  );
};

export default Checkout;