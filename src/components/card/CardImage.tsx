import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ImagePreview } from "@/components/ui/image-preview";

interface CardImageProps {
  images: string[];
  isOwner: boolean;
  isWishlisted: boolean;
  onWishlist: (e: React.MouseEvent) => void;
  onViewDetails: () => void;
  carName: string;
}

export const CardImage = ({ 
  images, 
  isOwner, 
  isWishlisted, 
  onWishlist,
  onViewDetails,
  carName 
}: CardImageProps) => {
  const handleCarouselClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const hasMultipleImages = images.length > 1;

  return (
    <div className="relative h-64 overflow-hidden group">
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
        {hasMultipleImages && (
          <>
            <CarouselPrevious className="hidden group-hover:flex absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white/90">
              <ChevronLeft className="h-4 w-4" />
            </CarouselPrevious>
            <CarouselNext className="hidden group-hover:flex absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white/90">
              <ChevronRight className="h-4 w-4" />
            </CarouselNext>
          </>
        )}
      </Carousel>
    </div>
  );
};