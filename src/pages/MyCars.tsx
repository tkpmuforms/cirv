
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getCarImages } from "@/utils/imageUtils";
import { CarsList } from "@/components/my-cars/CarsList";
import { DeleteCarDialog } from "@/components/my-cars/DeleteCarDialog";
import { EditCarDialog } from "@/components/my-cars/EditCarDialog";
import { useCarManagement } from "@/components/my-cars/useCarManagement";
import { CreditIncentiveBanner } from "@/components/my-cars/CreditIncentiveBanner";
import { Car } from "@/types/car";

const MyCars = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    carToDelete,
    setCarToDelete,
    carToEdit,
    setCarToEdit,
    handleDelete,
    handleViewDetails,
    handleEdit,
  } = useCarManagement();

  const { data: cars, isLoading } = useQuery({
    queryKey: ['my-cars', user?.id],
    queryFn: async () => {
      const { data: carsData, error } = await supabase
        .from('cars')
        .select(`
          *,
          bookings (
            id,
            total_credits,
            status
          ),
          car_availability (
            id,
            start_date,
            end_date
          )
        `)
        .eq('profile_id', user?.id)
        .order('created_at', { ascending: false }) as any;
      
      if (error) throw error;

      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);

          // Calculate confirmed bookings count and total credits
          const confirmedBookings = car.bookings ? 
            car.bookings.filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status)).length : 0;
          
          const totalCredits = car.bookings ? 
            car.bookings
              .filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status))
              .reduce((sum, booking) => sum + (booking.total_credits || 0), 0) : 0;

          // Create a properly typed Car object
          const carObject: Car = {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            name: `${car.year} ${car.make} ${car.model}`,
            confirmedBookings,
            totalCredits,
            availability: car.car_availability,
            profiles: { identity_verified: false } // Add required profiles property
          };

          return carObject;
        })
      );

      return processedCars;
    },
    enabled: !!user,
  });

  if (!user) {
    navigate('/login');
    return null;
  }
  

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Check if any car has availability set
  const hasCarWithAvailability = cars?.some(car => 
    car.availability && car.availability.length > 0
  );

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Cars</h1>
          <Button onClick={() => navigate('/list-car')}>List a New Car</Button>
        </div>

        {!hasCarWithAvailability && cars?.length ? <CreditIncentiveBanner /> : null}

        <CarsList
          cars={cars}
          onViewDetails={handleViewDetails}
          onEdit={handleEdit}
          onDelete={setCarToDelete}
        />
      </div>

      <DeleteCarDialog 
        car={carToDelete}
        onClose={() => setCarToDelete(null)}
        onDelete={handleDelete}
      />

      <EditCarDialog
        car={carToEdit}
        onClose={() => setCarToEdit(null)}
      />
    </>
  );
};

export default MyCars;
