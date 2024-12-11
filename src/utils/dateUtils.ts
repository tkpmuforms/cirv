import { format, parseISO } from "date-fns";
import { formatInTimeZone } from 'date-fns-tz';

export const formatDate = (dateString?: string) => {
  if (!dateString) return "Not specified";
  
  // Get user's timezone
  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  // Convert UTC date to user's timezone and format
  return formatInTimeZone(
    parseISO(dateString),
    userTimeZone,
    "MMM d, yyyy"
  );
};