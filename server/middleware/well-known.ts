export default defineEventHandler((event) => {
  const url = getRequestURL(event);
  
  // Check if this is a well-known path
  if (url.pathname.startsWith('/.well-known/')) {
    console.debug('Middleware handling well-known path:', url.pathname);
    
    // For Chrome DevTools requests, return an empty JSON object
    if (url.pathname.includes('com.chrome.devtools')) {
      return {}; // Return empty JSON
    }
    
    // For other well-known paths, you can handle them accordingly
    return null; // Return nothing
  }
})