/**
 * ResultsTable Component
 *
 * Displays the validation results in a tabular format with the following columns:
 * - Email ID: Unique identifier for the email
 * - Email Subject: Subject line of the email
 * - Cowboy AI Label: The original AI classification (Bid/Non-Bid)
 * - QA AI Verdict: The QA evaluator's independent classification
 * - Test Result: PASS (classifications match) or FAIL (mismatch)
 * - Reason: Human-readable explanation for the QA decision
 * - Confidence: How confident the QA evaluator is (High/Medium/Low)
 *
 * This table is the primary tool for QA engineers to review validation results
 * and understand why classifications may have failed.
 */

import React, { useState } from 'react';
import './ResultsTable.css';

function ResultsTable({ results }) {
  const [expandedRow, setExpandedRow] = useState(null);

  if (!results || results.length === 0) {
    return (
      <div className="empty-results">
        <div className="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <p>No results match the current filter</p>
      </div>
    );
  }

  /**
   * Get appropriate CSS class for test result badge
   */
  const getResultClass = (result) => {
    return result === 'PASS' ? 'result-pass' : 'result-fail';
  };

  /**
   * Get appropriate CSS class for confidence level
   */
  const getConfidenceClass = (confidence) => {
    switch (confidence) {
      case 'High':
        return 'confidence-high';
      case 'Medium':
        return 'confidence-medium';
      case 'Low':
        return 'confidence-low';
      default:
        return '';
    }
  };

  /**
   * Get appropriate CSS class for label badge
   */
  const getLabelClass = (label) => {
    return label === 'Bid' ? 'label-bid' : 'label-non-bid';
  };

  /**
   * Toggle row expansion for viewing full details on mobile
   */
  const toggleRow = (emailId) => {
    setExpandedRow(expandedRow === emailId ? null : emailId);
  };

  /**
   * Truncate text if too long
   */
  const truncateText = (text, maxLength = 50) => {
    if (!text) return '-';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  return (
    <div className="results-table-container">
      <table className="results-table">
        <thead>
          <tr>
            <th className="col-id">Email ID</th>
            <th className="col-subject">Email Subject</th>
            <th className="col-cowboy">Cowboy AI Label</th>
            <th className="col-qa">QA AI Verdict</th>
            <th className="col-result">Test Result</th>
            <th className="col-reason">Reason</th>
            <th className="col-confidence">Confidence</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result, index) => (
            <tr
              key={result.email_id || index}
              className={`
                ${result.test_result === 'FAIL' ? 'row-fail' : ''}
                ${result.needs_review ? 'row-review' : ''}
                ${expandedRow === result.email_id ? 'expanded' : ''}
              `}
              onClick={() => toggleRow(result.email_id)}
            >
              <td className="col-id">
                <span className="cell-content">{result.email_id}</span>
              </td>
              <td className="col-subject">
                <span className="cell-content" title={result.email_subject}>
                  {truncateText(result.email_subject, 40)}
                </span>
              </td>
              <td className="col-cowboy">
                <span className={`label-badge ${getLabelClass(result.cowboy_ai_label)}`}>
                  {result.cowboy_ai_label}
                </span>
              </td>
              <td className="col-qa">
                <span className={`label-badge ${getLabelClass(result.qa_ai_verdict)}`}>
                  {result.qa_ai_verdict}
                </span>
              </td>
              <td className="col-result">
                <span className={`result-badge ${getResultClass(result.test_result)}`}>
                  {result.test_result === 'PASS' ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  )}
                  {result.test_result}
                </span>
              </td>
              <td className="col-reason">
                <span className="cell-content reason-text" title={result.reason}>
                  {result.reason}
                </span>
              </td>
              <td className="col-confidence">
                <span className={`confidence-badge ${getConfidenceClass(result.confidence)}`}>
                  {result.confidence}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Results count */}
      <div className="results-footer">
        <span className="results-count">
          Showing {results.length} result{results.length !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}

export default ResultsTable;
