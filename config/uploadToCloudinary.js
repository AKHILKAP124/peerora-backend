import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

  // Configuration
  cloudinary.config({
    cloud_name: "htse-cloud-01",
    api_key: "481797292959928",
    api_secret: process.env.CLOUDINARY_API_SECRET, // Click 'View API Keys' above to copy your API secret
  });
    export const uploadFileToCloudinary = async (filePath) => {
      try {
          const result = await cloudinary.uploader.upload(filePath, {
              resource_type: "raw", // Use "raw" for non-image files
              folder: "notes",
        });
        return result.secure_url;
      } catch (error) {
        console.error("Error uploading to Cloudinary:", error);
        throw error;
      }
    };