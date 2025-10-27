import React, { useState } from "react";
import "../styles/FileList.css";
import { useFiles, formatBytes } from "../state/useFiles";
import API from "../api/axios";

const FileList = () => {
  const fs = useFiles();
  const [isUploading, setIsUploading] = useState(false);
  const items = fs.filtered || [];

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);

        await API.post("/files", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          }
        });
      }
      await fs.refresh(); // Refresh the file list after successful upload
    } catch (error) {
      console.error("Error uploading file:", error);
      alert('Failed to upload one or more files. Please try again.');
    } finally {
      setIsUploading(false);
      e.target.value = ""; // Clear input
    }
  };

  const renderUploadButton = () => (
    <label className="upload-button" role="button">
      <input
        type="file"
        multiple
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        disabled={isUploading}
      />
      {isUploading ? "Uploading..." : "Add New Files"}
    </label>
  );

  if (items.length === 0) {
    return (
      <div className="filelist">
        <h3 className="section-title">My files</h3>
        <div className="upload-center">
          <div className="upload-content">
            <div className="upload-icon">📁</div>
            <h2>No files yet</h2>
            <p>Upload your first file to get started</p>
            {renderUploadButton()}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="filelist">
      <h3 className="section-title">My files</h3>
      <div className="files-container">
        <div className="upload-bar">
          {renderUploadButton()}
        </div>
        <div className="cards-files">
          {items.map(f => (
            <div key={f._id} className="file-card">
              <div className="file-row">
                <div className="file-left" onClick={() => fs.showDetails(f._id)} role="button">
                  <span className="file-blob">🗂️</span>
                  <div className="file-name">{f.name}</div>
                </div>
                <div className="file-actions">
                  <button title="Download" onClick={() => fs.actions.download(f._id)}>⤵️</button>
                  <button title="Share" onClick={() => fs.actions.share(f._id)}>🔗</button>
                  <button title="More" onClick={() => fs.showDetails(f._id)}>⋯</button>
                </div>
              </div>
              <div className="file-meta">
                <span>{formatBytes(f.size)}</span>
                <span>{new Date(f.createdAt).toLocaleDateString()}</span>
                <span className={`pill ${f.status === "Shared" ? "green" : "gray"}`}>
                  {f.status || 'Private'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FileList;