import React, { useRef } from 'react';
import API from '../api/axios';
import '../styles/FileUploader.css';

export default function FileUploader({ onUploadComplete, minimal = false }) {
  const inputRef = useRef(null);

  function onPick() {
    inputRef.current?.click();
  }

  async function onInputChange(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        await API.post("/files", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          }
        });
        
        if (onUploadComplete) {
          onUploadComplete();
        }
      } catch (error) {
        console.error("Error uploading file:", error);
        alert('Failed to upload file: ' + file.name);
      }
    }
    
    // Clear input
    e.target.value = "";
  }

  if (minimal) {
    return (
      <div className="quick-upload" onClick={onPick}>
        <span className="upload-icon">+</span>
        <span className="upload-text">Add new files</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={onInputChange}
          hidden
        />
      </div>
    );
  }

  return (
    <div
      className="upload-dropzone"
      onClick={onPick}
      onDrop={(e) => {
        e.preventDefault();
        if (e.dataTransfer?.files?.length) {
          onInputChange({ target: { files: e.dataTransfer.files } });
        }
      }}
      onDragOver={(e) => e.preventDefault()}
      role="button"
      tabIndex={0}
    >
      <div className="drop-icon">⤴</div>
      <div className="drop-title">Drag and drop files here</div>
      <div className="drop-sub">or click to browse</div>
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={onInputChange}
        hidden
      />
    </div>
  );
}