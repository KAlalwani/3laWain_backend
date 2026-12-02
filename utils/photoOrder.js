function invalidPhotoOrder() {
  const error = new Error("Invalid photo order.");
  error.statusCode = 400;
  return error;
}

function getPhotoOrder(req) {
  const uploadedPhotos = (req.files || []).map(
    (file) => `/uploads/${file.filename}`,
  );
  const order = req.body.photoOrder;

  if (!Array.isArray(order)) {
    const savedPhotos = Array.isArray(req.body.photo) ? req.body.photo : [];
    return [...savedPhotos, ...uploadedPhotos];
  }

  const usedUploadIndexes = new Set();
  const photos = order.map((photo) => {
    if (photo?.type === "existing" && typeof photo.url === "string") {
      return photo.url;
    }

    if (
      photo?.type === "upload" &&
      Number.isInteger(photo.index) &&
      uploadedPhotos[photo.index] &&
      !usedUploadIndexes.has(photo.index)
    ) {
      usedUploadIndexes.add(photo.index);
      return uploadedPhotos[photo.index];
    }

    throw invalidPhotoOrder();
  });

  if (usedUploadIndexes.size !== uploadedPhotos.length) {
    throw invalidPhotoOrder();
  }

  return photos;
}

module.exports = getPhotoOrder;
