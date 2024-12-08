import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const MyCars = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: cars, isLoading, refetch } = useQuery({
    queryKey: ['my-cars', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data: carsData, error } = await supabase
        .from('cars')
        .select('*, bookings(*)')
        .eq('profile_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return carsData;
    },
    enabled: !!user,
  });

  const handleDelete = async (car: Car & { bookings: any[] }) => {
    if (car.bookings && car.bookings.length > 0) {
      toast.error("Cannot delete car with existing bookings");
      return;
    }

    try {
      // Delete images from storage
      const { data: mainImage } = await supabase.storage
        .from('cirv')
        .remove([`dev/${car.id}/main.jpg`]);

      // Try to delete any additional images (up to 5)
      for (let i = 1; i <= 5; i++) {
        await supabase.storage
          .from('cirv')
          .remove([`dev/${car.id}/additional-${i}.jpg`]);
      }

      // Delete car record
      const { error: deleteError } = await supabase
        .from('cars')
        .delete()
        .eq('id', car.id);

      if (deleteError) throw deleteError;

      toast.success("Car deleted successfully");
      refetch();
    } catch (error) {
      console.error('Error deleting car:', error);
      toast.error("Failed to delete car");
    }
  };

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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Cars</h1>
        <Button onClick={() => navigate('/list-car')}>List a New Car</Button>
      </div>

      {!cars || cars.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-4">You haven't listed any cars yet</h2>
          <p className="text-muted-foreground mb-6">
            Start earning credits by sharing your car with the community
          </p>
          <Button onClick={() => navigate('/list-car')}>List Your First Car</Button>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Car</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cars.map((car) => (
                <TableRow key={car.id}>
                  <TableCell className="font-medium">
                    {car.year} {car.make} {car.model}
                  </TableCell>
                  <TableCell>{car.location}</TableCell>
                  <TableCell>{car.credits} credits/day</TableCell>
                  <TableCell>
                    {car.bookings?.length > 0 ? 'Has bookings' : 'Available'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(`/cars/${car.id}`)}
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(`/cars/${car.id}/edit`)}
                        title="Edit car"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(car)}
                        title="Delete car"
                        disabled={car.bookings?.length > 0}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default MyCars;