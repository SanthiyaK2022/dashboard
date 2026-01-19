/**
 * SummaryCards Component
 *
 * Displays summary statistics for the validation results:
 * - Total Emails processed
 * - Passed tests (matching classifications)
 * - Failed tests (mismatched classifications)
 * - Overall Accuracy percentage
 *
 * These cards provide a quick overview for QA engineers to understand
 * the validation results at a glance.
 */

import React from 'react';
import './SummaryCards.css';

function SummaryCards({ summary }) {
  const { total_emails, passed, failed, accuracy_percentage } = summary;

  // Determine accuracy status for visual indication
  const getAccuracyStatus = () => {
    if (accuracy_percentage >= 90) return 'excellent';
    if (accuracy_percentage >= 70) return 'good';
    if (accuracy_percentage >= 50) return 'warning';
    return 'poor';
  };

  return (
    <div className="summary-cards">
      {/* Total Emails Card */}
      <div className="summary-card total">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        </div>
        <div className="card-content">
          <span className="card-value">{total_emails}</span>
          <span className="card-label">Total Emails</span>
        </div>
      </div>

      {/* Passed Tests Card */}
      <div className="summary-card passed">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <div className="card-content">
          <span className="card-value">{passed}</span>
          <span className="card-label">Passed</span>
        </div>
      </div>

      {/* Failed Tests Card */}
      <div className="summary-card failed">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <div className="card-content">
          <span className="card-value">{failed}</span>
          <span className="card-label">Failed</span>
        </div>
      </div>

      {/* Accuracy Card */}
      <div className={`summary-card accuracy ${getAccuracyStatus()}`}>
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div className="card-content">
          <span className="card-value">{accuracy_percentage}%</span>
          <span className="card-label">Accuracy</span>
        </div>
      </div>
    </div>
  );
}

export default SummaryCards;
