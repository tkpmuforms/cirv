
/**
 * Formats a display name into a privacy-focused format showing only first name and first letter of last name
 * Example: "John Doe" -> "John D."
 * 
 * @param displayName The full display name to format
 * @param showFull Optional flag to show the full name (for the user's own profile)
 * @returns Formatted name
 */
export const formatName = (displayName: string | null | undefined, showFull = false): string => {
  if (!displayName) return 'User';
  
  // If showing full name is requested, return the original name
  if (showFull) return displayName;
  
  const names = displayName.trim().split(' ');
  
  // If there's only one name, return it
  if (names.length === 1) return names[0];
  
  // Get first name and first letter of last name
  const firstName = names[0];
  const lastInitial = names[names.length - 1].charAt(0);
  
  return `${firstName} ${lastInitial}.`;
};
