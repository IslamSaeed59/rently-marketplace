const cloudinary = require("cloudinary").v2;
const streamifier = require("streamifier");

const isConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const ROOT_FOLDER = "rently/uploads";

const uploadBuffer = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${ROOT_FOLDER}/${folder}`,
        resource_type: "image",
        transformation: [
          { width: 1600, height: 1600, crop: "limit", quality: "auto" },
        ],
      },
      (error, result) => (error ? reject(error) : resolve(result.secure_url)),
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });

// Upload multer files and return their URLs. Only URLs go in the database.
const uploadFiles = async (files, folder) => {
  if (!files || files.length === 0) return [];
  if (!isConfigured) {
    const error = new Error("Image uploads are not configured on this server.");
    error.status = 503;
    throw error;
  }
  return Promise.all(files.map((file) => uploadBuffer(file.buffer, folder)));
};

const deleteAllUploads = async () => {
  if (!isConfigured) return;
  await cloudinary.api.delete_resources_by_prefix(`${ROOT_FOLDER}/`);
};

module.exports = { uploadFiles, deleteAllUploads };
