import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2, Eye, Edit, Trash, CalendarRange } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { getCarImages } from "@/utils/imageUtils";

const MyCars = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: cars, isLoading } = useQuery({
    queryKey: ['my-cars', user?.id],
    queryFn: async () => {
      const { data: carsData, error } = await supabase
        .from('cars')
        .select('*')
        .eq('profile_id', user?.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      // Process each car to get its images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
          };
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Cars</h1>
        <Button onClick={() => navigate('/list-car')}>List a New Car</Button>
      </div>

      {cars?.length === 0 ? (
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
                <TableHead>Credits/day</TableHead>
                <TableHead>Available From</TableHead>
                <TableHead>Available To</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cars?.map((car) => (
                <TableRow key={car.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <img
                        src={car.image}
                        alt={`${car.year} ${car.make} ${car.model}`}
                        className="h-12 w-12 object-cover rounded"
                      />
                      <span>{`${car.year} ${car.make} ${car.model}`}</span>
                    </div>
                  </TableCell>
                  <TableCell>{car.location}</TableCell>
                  <TableCell>{car.credits}</TableCell>
                  <TableCell>
                    {car.availableFrom ? format(new Date(car.availableFrom), 'MMM d, yyyy') : 'Not set'}
                  </TableCell>
                  <TableCell>
                    {car.availableTo ? format(new Date(car.availableTo), 'MMM d, yyyy') : 'Not set'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(`/cars/${car.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(`/cars/${car.id}`, { state: { carDetails: car } })}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(`/cars/${car.id}/availability`)}
                      >
                        <CalendarRange className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash className="h-4 w-4" />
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