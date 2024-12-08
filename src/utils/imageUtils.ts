import { SupabaseClient } from '@supabase/supabase-js';

export async function getCarImages(supabase: SupabaseClient, carId: number) {
  let mainImageUrl = '';
  let additionalImageUrls: string[] = [];

  try {
    console.log('Starting image fetch for car:', carId);
    
    // Get the main image URL with cache control
    const { data: mainImageData } = await supabase
      .storage
      .from('cirv')
      .getPublicUrl(`dev/${carId}/main.jpg`, {
        transform: {
          quality: 75
        }
      });

    if (mainImageData) {
      mainImageUrl = mainImageData.publicUrl;
      console.log('Main image URL:', mainImageUrl);
    }

    // List all files in the car's directory
    console.log('Fetching file list for car directory:', `dev/${carId}`);
    const { data: additionalImages, error: listError } = await supabase
      .storage
      .from('cirv')
      .list(`dev/${carId}`, {
        limit: 100,
        offset: 0,
        sortBy: { column: 'name', order: 'asc' }
      });

    console.log('Raw file list response:', additionalImages); // Debug log
    
    if (listError) {
      console.error('Error listing additional images:', listError);
      return { mainImageUrl, additionalImageUrls };
    }

    // Filter and process additional images
    if (additionalImages && additionalImages.length > 0) {
      console.log('Total files found:', additionalImages.length);
      
      const filteredImages = additionalImages.filter(file => {
        const isValid = file.name !== 'main.jpg' && file.name.match(/\.(jpg|jpeg|png|webp)$/i);
        console.log('File:', file.name, 'Valid:', isValid);
        return isValid;
      });

      console.log('Filtered images:', filteredImages);

      if (filteredImages.length > 0) {
        // Use Promise.all to wait for all public URLs to be fetched
        additionalImageUrls = await Promise.all(
          filteredImages.map(async (file) => {
            console.log('Fetching public URL for:', file.name);
            const { data } = await supabase
              .storage
              .from('cirv')
              .getPublicUrl(`dev/${carId}/${file.name}`, {
                transform: {
                  quality: 75
                }
              });
            const url = data?.publicUrl || '';
            console.log('Got public URL for', file.name, ':', url);
            return url;
          })
        ).then(urls => urls.filter(url => url !== ''));
      }
    }

    console.log('Final additional image URLs:', additionalImageUrls);
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
  }

  return { mainImageUrl, additionalImageUrls };
}