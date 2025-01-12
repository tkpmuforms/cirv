export const getAppUrl = () => {
  const appUrl = import.meta.env.VITE_APP_URL || '';
  // Remove any trailing slashes, colons, or spaces
  return appUrl.replace(/[:/\s]+$/, '');
};