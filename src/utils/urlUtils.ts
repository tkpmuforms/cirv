export const getAppUrl = () => {
  const appUrl = import.meta.env.VITE_APP_URL || '';
  // Remove any trailing slashes, colons, or spaces and ensure no trailing slash
  return appUrl.replace(/[:/\s]+$/, '').replace(/\/$/, '');
};