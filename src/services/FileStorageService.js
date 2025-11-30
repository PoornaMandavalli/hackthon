// FileStorageService.js - A service to handle file uploads and storage
// In a real application, this would interact with a server to store files

// Upload a file
// Upload a file
const uploadFile = (file, metadata) => {
  return new Promise((resolve, reject) => {
    // Check file size (limit to 3MB for localStorage)
    if (file.size > 3 * 1024 * 1024) {
      reject(new Error('File size exceeds 3MB limit for local storage'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        // Generate a unique file ID
        const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Get Base64 string
        const fileUrl = event.target.result;

        // Store the file information in localStorage
        const storedFiles = JSON.parse(localStorage.getItem('storedFiles') || '{}');
        storedFiles[fileId] = {
          id: fileId,
          name: file.name,
          type: file.type,
          size: file.size,
          url: fileUrl,
          metadata
        };

        try {
          localStorage.setItem('storedFiles', JSON.stringify(storedFiles));

          // Simulate network delay
          setTimeout(() => {
            resolve({
              id: fileId,
              name: file.name,
              url: fileUrl
            });
          }, 1000);
        } catch (e) {
          reject(new Error('Storage quota exceeded. Please try a smaller file.'));
        }
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);

    // Read file as Data URL (Base64)
    reader.readAsDataURL(file);
  });
};

// Get a file by ID
const getFile = (fileId) => {
  const storedFiles = JSON.parse(localStorage.getItem('storedFiles') || '{}');
  return storedFiles[fileId] || null;
};

// Helper to convert Base64 Data URL to Blob URL for better browser handling
const getFileAsBlobUrl = (fileId) => {
  const file = getFile(fileId);
  if (!file || !file.url) return null;

  try {
    // Split the Data URL to get the content type and base64 data
    const parts = file.url.split(';base64,');
    const contentType = parts[0].split(':')[1];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);

    for (let i = 0; i < rawLength; ++i) {
      uInt8Array[i] = raw.charCodeAt(i);
    }

    const blob = new Blob([uInt8Array], { type: contentType });
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Error converting to Blob URL:', error);
    return file.url; // Fallback to original Data URL
  }
};

// Export the file storage service
const FileStorageService = {
  uploadFile,
  getFile,
  getFileAsBlobUrl
};

export default FileStorageService;