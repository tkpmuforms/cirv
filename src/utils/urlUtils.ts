export const getAppUrl = () => {
  const appUrl = import.meta.env.VITE_APP_URL || '';
  
  // Clean the URL by:
  // 1. Trimming whitespace
  // 2. Removing any trailing colons that aren't part of http:// or https://
  // 3. Removing any trailing slashes
  const cleanedUrl = appUrl.trim()
    .replace(/:[/]*$/, '') // Remove trailing colon and any slashes after it
    .replace(/\/+$/, ''); // Remove any trailing slashes

  // Validate URL format
  try {
    new URL(cleanedUrl);
    return cleanedUrl;
  } catch (e) {
    console.error('Invalid URL format:', cleanedUrl);
    return ''; // Return empty string if URL is invalid
  }
};