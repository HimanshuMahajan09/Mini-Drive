import axios from "./axios";

const FILES_URL = "/files";

// Upload
export const uploadFile = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append("file", file);
  const config = {};
  if (typeof onUploadProgress === "function") {
    config.onUploadProgress = onUploadProgress;
  }
  return axios.post(`${FILES_URL}/upload`, formData, config);
};

// Active files
export const getFiles = () => axios.get(FILES_URL);

// Move to trash
export const deleteFile = (id) => axios.delete(`${FILES_URL}/${id}`);

// Trash
export const getTrashedFiles = () => axios.get(`${FILES_URL}/trash`);

export const restoreFile = (id) =>
  axios.patch(`${FILES_URL}/${id}/restore`, null);

export const deleteFilePermanently = (id) =>
  axios.delete(`${FILES_URL}/${id}/permanent`);

// Favorites
export const getFavoriteFiles = () =>
  axios.get(`${FILES_URL}/favorites`);

export const setFavorite = (id, isFavorite) =>
  axios.patch(`${FILES_URL}/${id}/favorite`, { isFavorite });

// Utils
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

export default {
  uploadFile,
  getFiles,
  deleteFile,
  getTrashedFiles,
  restoreFile,
  deleteFilePermanently,
  getFavoriteFiles,
  setFavorite,
};
