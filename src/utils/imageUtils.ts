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

    // Get the list of all images
    const { data: images, error: listError } = await supabase
      .storage
      .from('cirv')
      .list(`dev/${carId}`);

    console.log('Raw images for car', carId, ':', images); // Debug log
    
    if (listError) {
      console.error('Error listing images:', listError);
      return { mainImageUrl, additionalImageUrls };
    }

    // Filter and sort additional images
    if (images && images.length > 0) {
      const additionalImages = images
        .filter(file => file.name.startsWith('additional-') && file.name.match(/\.(jpg|jpeg|png|webp)$/i))
        .sort((a, b) => {
          // Extract numbers from filenames (e.g., "additional-1.jpg" -> 1)
          const numA = parseInt(a.name.match(/additional-(\d+)/)?.[1] || '0');
          const numB = parseInt(b.name.match(/additional-(\d+)/)?.[1] || '0');
          return numA - numB;
        });

      console.log('Filtered additional images:', additionalImages); // Debug log

      // Get public URLs for additional images
      additionalImageUrls = await Promise.all(
        additionalImages.map(async (file) => {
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