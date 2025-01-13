export const getAppUrl = () => {
  const appUrl = import.meta.env.VITE_APP_URL || '';
  // Remove any trailing slashes, colons, spaces, and ensure clean URL format
  return appUrl.trim().replace(/[:\/\s]+$/, '');
};