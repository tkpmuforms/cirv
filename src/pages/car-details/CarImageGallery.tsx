import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useState } from "react";
import { type CarouselApi } from "@/components/ui/carousel";

interface CarImageGalleryProps {
  images: string[];
  isOwner: boolean;
  isWishlisted: boolean;
  onWishlist: () => void;
}

export const CarImageGallery = ({ 
  images, 
  isOwner, 
  isWishlisted, 
  onWishlist 
}: CarImageGalleryProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    carouselApi?.scrollTo(index);
  };

  return (
    <div className="space-y-6">
      <div className="relative">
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
        <Carousel className="w-full" setApi={setCarouselApi}>
          <CarouselContent>
            {images.map((img, i) => (
              <CarouselItem key={i}>
                <div className="aspect-video">
                  <img
                    src={img}
                    alt={`View ${i + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {images.length > 1 && (
            <>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
            </>
          )}
        </Carousel>
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-4">
          {images.map((img, i) => (
            <div 
              key={i} 
              className={`aspect-video cursor-pointer transition-all duration-200 ${
                selectedImageIndex === i ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handleImageClick(i)}
            >
              <img
                src={img}
                alt={`View ${i + 1}`}
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};