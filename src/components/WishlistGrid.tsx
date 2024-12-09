import { useWishlist } from "@/hooks/useWishlist";
import { Card } from "./Card";
import { Loader2 } from "lucide-react";

export const WishlistGrid = () => {
  const { wishlist } = useWishlist();

  if (!wishlist) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        Your wishlist is empty.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {wishlist.map((item, index) => (
        <Card 
          key={item.id} 
          car={{
            ...item.cars,
            image: item.cars.image || '/placeholder.svg',
            images: item.cars.images || []
          }} 
          index={index} 
        />
      ))}
    </div>
  );
};