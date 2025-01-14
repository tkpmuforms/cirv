export const getAppUrl = () => {
  const appUrl = import.meta.env.VITE_APP_URL || '';
  // Remove any trailing slashes, colons, and ensure clean URL format
  return appUrl.trim()
    .replace(/:[/]*$/, '') // Remove trailing colon and any slashes after it
    .replace(/\/+$/, '') // Remove any trailing slashes
    .replace(/:(?!\/\/)/, ''); // Remove any colons that aren't part of http:// or https://
};