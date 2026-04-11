export const resolveImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  
  // Base URL for the backend server
  // In production, this would come from an environment variable
  const SERVER_URL = 'http://localhost:5001';
  
  // Ensure we don't double up slashes
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SERVER_URL}${cleanPath}`;
};
