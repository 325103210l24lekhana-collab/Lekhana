/**
 * Upload a single image to Cloudinary using an unsigned upload preset.
 * Returns the uploaded image's secure URL.
 */

const cloudinaryUpload = async (file) => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  console.log("========== Cloudinary Debug ==========");
  console.log("Environment:", import.meta.env);
  console.log("Cloud Name:", cloudName);
  console.log("Upload Preset:", uploadPreset);

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary is not configured. Check your .env file."
    );
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

  console.log("Upload URL:", url);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  try {
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    console.log("Status:", response.status);
    console.log("Cloudinary Response:", data);

    if (!response.ok) {
      throw new Error(data?.error?.message || "Image upload failed");
    }

    if (!data.secure_url) {
      throw new Error("Cloudinary did not return a secure URL.");
    }

    return data.secure_url;
  } catch (err) {
    console.error("Cloudinary Upload Error:", err);
    throw new Error(`Image upload failed: ${err.message}`);
  }
};

export default cloudinaryUpload;