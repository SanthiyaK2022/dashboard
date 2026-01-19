/**
 * AI QA Email Classifier - Main Application
 *
 * This application provides a QA dashboard for validating email bid classifications.
 * It allows QA engineers to:
 * 1. Upload CSV files containing email data
 * 2. Run AI validation against the classifications
 * 3. View detailed results with filtering capabilities
 */

import React, { useState, useCallback } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import SummaryCards from './components/SummaryCards';
import FilterBar from './components/FilterBar';
import ResultsTable from './components/ResultsTable';

function App() {
  // State for uploaded file
  const [selectedFile, setSelectedFile] = useState(null);

  // State for validation results
  const [results, setResults] = useState(null);
  const [summary, setSummary] = useState(null);

  // State for UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filter state
  const [activeFilter, setActiveFilter] = useState('all');

  /**
   * Handle file selection from upload component
   */
  const handleFileSelect = useCallback((file) => {
    setSelectedFile(file);
    setResults(null);
    setSummary(null);
    setError(null);
    setActiveFilter('all');
  }, []);

  /**
   * Run AI validation on the uploaded CSV file
   * Sends file to backend API and processes results
   */
  const handleRunValidation = async () => {
    if (!selectedFile) {
      setError('Please select a CSV file first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch('/api/validate', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Validation failed');
      }

      const data = await response.json();
      setResults(data.results);
      setSummary(data.summary);
    } catch (err) {
      setError(err.message || 'An error occurred during validation');
      console.error('Validation error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filter results based on active filter
   */
  const getFilteredResults = () => {
    if (!results) return [];

    switch (activeFilter) {
      case 'pass':
        return results.filter(r => r.test_result === 'PASS');
      case 'fail':
        return results.filter(r => r.test_result === 'FAIL');
      case 'review':
        return results.filter(r => r.needs_review);
      default:
        return results;
    }
  };

  /**
   * Download sample CSV template
   */
  const handleDownloadTemplate = () => {
    window.open('/api/template', '_blank');
  };

  /**
   * Reset the application state
   */
  const handleReset = () => {
    setSelectedFile(null);
    setResults(null);
    setSummary(null);
    setError(null);
    setActiveFilter('all');
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>AI QA Email Classifier</h1>
            <p>Validate email bid classifications with AI-powered QA</p>
          </div>
          {results && (
            <button className="btn btn-secondary" onClick={handleReset}>
              New Validation
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {/* Upload Section - shown when no results */}
        {!results && (
          <section className="upload-section">
            <div className="upload-card">
              <h2>Upload Email Data</h2>
              <p className="upload-description">
                Upload a CSV file containing email data to validate classifications.
                Maximum 200 records per file.
              </p>

              <FileUpload
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
              />

              {selectedFile && (
                <div className="file-info">
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">
                    ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
              )}

              {error && (
                <div className="error-message">
                  <span className="error-icon">!</span>
                  {error}
                </div>
              )}

              <div className="upload-actions">
                <button
                  className="btn btn-primary btn-large"
                  onClick={handleRunValidation}
                  disabled={!selectedFile || loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Running Validation...
                    </>
                  ) : (
                    'Run AI Validation'
                  )}
                </button>

                <button
                  className="btn btn-outline"
                  onClick={handleDownloadTemplate}
                >
                  Download CSV Template
                </button>
              </div>

              <div className="csv-format-info">
                <h3>Expected CSV Format</h3>
                <code>
                  email_id, email_subject, email_body, sender_email, receiver_email
                </code>
              </div>
            </div>
          </section>
        )}

        {/* Results Section - shown when validation complete */}
        {results && summary && (
          <section className="results-section">
            {/* Summary Cards */}
            <SummaryCards summary={summary} />

            {/* Filter Bar */}
            <FilterBar
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              counts={{
                all: results.length,
                pass: results.filter(r => r.test_result === 'PASS').length,
                fail: results.filter(r => r.test_result === 'FAIL').length,
                review: results.filter(r => r.needs_review).length,
              }}
            />

            {/* Results Table */}
            <ResultsTable results={getFilteredResults()} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>AI QA Email Classifier v1.0 | For QA validation purposes only</p>
      </footer>
    </div>
  );
}

export default App;
