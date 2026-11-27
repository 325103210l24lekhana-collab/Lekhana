/**
 * Upload one image to Cloudinary using an unsigned upload preset.
 * Returns the uploaded image's secure URL.
 */
const cloudinaryUpload = async (file) => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary is not configured. Check your client .env file.');
  }

  if (!(file instanceof File)) {
    throw new Error('Please select a valid image file.');
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  try {
    const response = await fetch(url, { method: 'POST', body: formData });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error?.message || 'Image upload failed.');
    }
    if (!data.secure_url) {
      throw new Error('Cloudinary did not return a secure URL.');
    }

    return data.secure_url;
  } catch (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }
};

export default cloudinaryUpload;
