

import 'server-only';

export async function fetchImageAsBase64(
  imageUrl: string
): Promise<{ base64: string; mimeType: string } | null> {
  try {
    const response = await fetch(imageUrl);
    
    if (!response.ok) {
      return null;
    }
    
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    
    return { base64, mimeType: contentType };
  } catch (error) {
    return null;
  }
}


export async function prepareImagesForAI(
  imageUrls: string[],
  maxImages: number = 3
): Promise<Array<{ base64: string; mimeType: string }>> {
  // Limit number of images for cost control
  const limitedUrls = imageUrls.slice(0, maxImages);
  
  // Fetch all images in parallel
  const imagePromises = limitedUrls.map(url => fetchImageAsBase64(url));
  const results = await Promise.all(imagePromises);
  
  // Filter out failed fetches
  return results.filter((img): img is { base64: string; mimeType: string } => img !== null);
}
