/**
 * FileUpload Component
 *
 * Provides drag-and-drop and click-to-upload functionality for CSV files.
 * Features:
 * - Drag and drop support
 * - File type validation (CSV only)
 * - Visual feedback for drag states
 */

import React, { useCallback, useState, useRef } from 'react';
import './FileUpload.css';

function FileUpload({ onFileSelect, selectedFile }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  /**
   * Validate that the file is a CSV
   */
  const validateFile = (file) => {
    if (!file) return false;
    const validTypes = ['text/csv', 'application/vnd.ms-excel'];
    const isValidType = validTypes.includes(file.type) || file.name.endsWith('.csv');
    return isValidType;
  };

  /**
   * Handle file selection from input or drop
   */
  const handleFile = useCallback((file) => {
    if (validateFile(file)) {
      onFileSelect(file);
    } else {
      alert('Please upload a valid CSV file');
    }
  }, [onFileSelect]);

  /**
   * Handle drag events
   */
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  /**
   * Handle click to open file dialog
   */
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Handle file input change
   */
  const handleInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  return (
    <div
      className={`file-upload ${isDragging ? 'dragging' : ''} ${selectedFile ? 'has-file' : ''}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleInputChange}
        className="file-input-hidden"
      />

      <div className="upload-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>

      <div className="upload-text">
        {selectedFile ? (
          <span className="selected-file-text">
            Click or drag to replace file
          </span>
        ) : (
          <>
            <span className="upload-primary-text">
              Drag and drop your CSV file here
            </span>
            <span className="upload-secondary-text">
              or click to browse
            </span>
          </>
        )}
      </div>

      <div className="upload-hint">
        Accepts CSV files up to 200 records
      </div>
    </div>
  );
}

export default FileUpload;
