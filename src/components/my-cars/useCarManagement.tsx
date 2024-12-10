import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";

export const useCarManagement = () => {
  const [carToDelete, setCarToDelete] = useState<Car | null>(null);
  const [carToUpdateAvailability, setCarToUpdateAvailability] = useState<Car | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    if (!carToDelete) return;

    try {
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('id')
        .eq('car_id', carToDelete.id)
        .limit(1);

      if (bookingsError) throw bookingsError;

      if (bookings && bookings.length > 0) {
        toast("Cannot delete car", {
          description: "This car has existing bookings and cannot be deleted.",
        });
        setCarToDelete(null);
        return;
      }

      const imagesToDelete = [`dev/${carToDelete.id}/main.jpg`];
      for (let i = 0; i <= 5; i++) {
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.jpg`);
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.jpeg`);
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.png`);
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.webp`);
      }

      const { error: storageError } = await supabase
        .storage
        .from('cirv')
        .remove(imagesToDelete);

      if (storageError) {
        console.error('Error deleting images:', storageError);
      }

      const { error: deleteError } = await supabase
        .from('cars')
        .delete()
        .eq('id', carToDelete.id);

      if (deleteError) throw deleteError;

      toast("Car deleted", {
        description: "Your car has been successfully removed from the platform.",
      });

      queryClient.invalidateQueries({ queryKey: ['my-cars'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    } catch (error) {
      console.error('Error deleting car:', error);
      toast("Error", {
        description: "Failed to delete the car. Please try again.",
      });
    } finally {
      setCarToDelete(null);
    }
  };

  const handleViewDetails = (car: Car) => {
    navigate(`/cars/${car.id}`, { state: { carDetails: car } });
  };

  const handleEdit = (car: Car) => {
    navigate(`/cars/${car.id}`, { state: { carDetails: car } });
  };

  const handleManageAvailability = (car: Car) => {
    console.log('Setting car for availability management:', car); // Debug log
    setCarToUpdateAvailability(car);
  };

  return {
    carToDelete,
    setCarToDelete,
    carToUpdateAvailability,
    setCarToUpdateAvailability,
    handleDelete,
    handleViewDetails,
    handleEdit,
    handleManageAvailability,
  };
};