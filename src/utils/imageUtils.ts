import { SupabaseClient } from '@supabase/supabase-js';

export async function getCarImages(supabase: SupabaseClient, carId: number) {
  let mainImageUrl = '';
  let additionalImageUrls: string[] = [];

  try {
    // Get the main image URL
    const { data: mainImageData } = await supabase
      .storage
      .from('cirv')
      .getPublicUrl(`dev/${carId}/main.jpg`);

    if (mainImageData) {
      mainImageUrl = mainImageData.publicUrl;
    }

    // Get the list of additional images
    const { data: additionalImages, error: listError } = await supabase
      .storage
      .from('cirv')
      .list(`dev/${carId}`);

    console.log('Raw additional images for car', carId, ':', additionalImages); // Debug log
    
    if (listError) {
      console.error('Error listing additional images:', listError);
      return { mainImageUrl, additionalImageUrls };
    }

    // Filter out main.jpg and get public URLs for additional images
    if (additionalImages && additionalImages.length > 0) {
      const filteredImages = additionalImages.filter(file => 
        file.name !== 'main.jpg' && 
        file.name.match(/\.(jpg|jpeg|png|webp)$/i)
      );

      console.log('Filtered images:', filteredImages); // Debug log

      // Use Promise.all to wait for all public URLs to be fetched
      additionalImageUrls = await Promise.all(
        filteredImages.map(async (file) => {
          const { data } = await supabase
            .storage
            .from('cirv')
            .getPublicUrl(`dev/${carId}/${file.name}`);
          return data?.publicUrl || '';
        })
      ).then(urls => urls.filter(url => url !== ''));
    }

    console.log('Processed additional image URLs:', additionalImageUrls); // Debug log
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
  }

  return { mainImageUrl, additionalImageUrls };
}