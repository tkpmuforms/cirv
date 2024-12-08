import { SupabaseClient } from '@supabase/supabase-js';

export async function getCarImages(supabase: SupabaseClient, carId: string) {
  let mainImageUrl = '';
  let additionalImageUrls: string[] = [];

  try {
    console.log('Fetching images for car:', carId);
    
    // Get all images for this car
    const { data: carImages, error } = await supabase
      .from('car_images')
      .select('*')
      .eq('car_id', carId)
      .order('is_main', { ascending: false });

    if (error) {
      console.error('Error fetching car images:', error);
      throw error;
    }

    console.log('Car images fetched:', carImages);

    // Process images
    for (const image of carImages) {
      const { data: imageData } = supabase
        .storage
        .from('cirv')
        .getPublicUrl(image.file_path);

      if (image.is_main) {
        mainImageUrl = imageData.publicUrl;
      } else {
        additionalImageUrls.push(imageData.publicUrl);
      }
    }

    console.log('Processed image URLs:', { mainImageUrl, additionalImageUrls });
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
  }

  return { mainImageUrl, additionalImageUrls };
}