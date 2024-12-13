import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { ImagePreview } from "@/components/ui/image-preview";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface CardImageProps {
  images: string[];
  isOwner: boolean;
  isWishlisted: boolean;
  onWishlist: (e: React.MouseEvent) => void;
  onViewDetails: () => void;
  carName: string;
  ownerAvatar?: string;
  ownerName?: string;
}

export const CardImage = ({ 
  images, 
  isOwner, 
  isWishlisted, 
  onWishlist,
  onViewDetails,
  carName,
  ownerAvatar,
  ownerName
}: CardImageProps) => {
  const handleCarouselClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="relative h-64 overflow-hidden">
      {!isOwner && (
        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-2 right-2 z-10 bg-white/80 hover:bg-white/90 ${
            isWishlisted ? "text-red-500" : ""
          }`}
          onClick={onWishlist}
        >
          <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
        </Button>
      )}
      <Avatar className="absolute top-2 left-2 z-10 border-2 border-white shadow-md">
        <AvatarImage src={ownerAvatar} alt={ownerName || "Car owner"} />
        <AvatarFallback>{ownerName ? ownerName.charAt(0).toUpperCase() : "U"}</AvatarFallback>
      </Avatar>
      <Carousel className="w-full h-full" onClick={handleCarouselClick}>
        <CarouselContent>
          {images.map((img, i) => (
            <CarouselItem key={i} onClick={onViewDetails}>
              <div className="h-64">
                <ImagePreview
                  src={img}
                  alt={`${carName} - View ${i + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};