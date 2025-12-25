// Helper function to get full image URL
export const getImageUrl = (imageUrl) => {
  if (!imageUrl) return null
  
  // If already a full URL, return as is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl
  }
  
  // Otherwise, prepend the backend URL
  const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080'
  return `${backendUrl}${imageUrl}`
}

