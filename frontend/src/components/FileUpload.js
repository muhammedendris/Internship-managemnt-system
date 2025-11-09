import React, { useState } from 'react';
import { fileAPI } from '../services/api';
import './FileUpload.css';

const FileUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage('Please select a file');
      return;
    }

    setUploading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('description', description);

    try {
      const res = await fileAPI.upload(formData);

      if (res.data.success) {
        setMessage('File uploaded successfully!');
        setFile(null);
        setDescription('');
        // Reset file input
        document.getElementById('file-input').value = '';

        // Callback to parent component
        if (onUploadSuccess) {
          onUploadSuccess();
        }

        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to upload file');
    }

    setUploading(false);
  };

  return (
    <div className="file-upload-container">
      <form onSubmit={handleSubmit} className="file-upload-form">
        <div className="form-group">
          <label>Select File</label>
          <input
            id="file-input"
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
          />
          {file && <p className="file-selected">Selected: {file.name}</p>}
        </div>

        <div className="form-group">
          <label>Description (Optional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Weekly Report Week 1"
          />
        </div>

        <button type="submit" className="btn-primary" disabled={uploading || !file}>
          {uploading ? 'Uploading...' : 'Upload File'}
        </button>
      </form>

      {message && (
        <div
          className={
            message.includes('success') ? 'upload-success' : 'upload-error'
          }
        >
          {message}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
