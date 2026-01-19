/**
 * FilterBar Component
 *
 * Provides filtering capabilities for the results table:
 * - All: Show all validation results
 * - PASS: Show only emails where Cowboy AI and QA evaluator agreed
 * - FAIL: Show only mismatched classifications
 * - Needs Review: Show emails that need human review (low confidence or failed)
 *
 * This helps QA engineers quickly focus on problem areas.
 */

import React from 'react';
import './FilterBar.css';

function FilterBar({ activeFilter, onFilterChange, counts }) {
  const filters = [
    {
      id: 'all',
      label: 'All Results',
      count: counts.all,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      )
    },
    {
      id: 'pass',
      label: 'Passed',
      count: counts.pass,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )
    },
    {
      id: 'fail',
      label: 'Failed',
      count: counts.fail,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      )
    },
    {
      id: 'review',
      label: 'Needs Review',
      count: counts.review,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      )
    }
  ];

  return (
    <div className="filter-bar">
      <span className="filter-label">Filter by:</span>
      <div className="filter-buttons">
        {filters.map((filter) => (
          <button
            key={filter.id}
            className={`filter-btn ${filter.id} ${activeFilter === filter.id ? 'active' : ''}`}
            onClick={() => onFilterChange(filter.id)}
          >
            <span className="filter-icon">{filter.icon}</span>
            <span className="filter-text">{filter.label}</span>
            <span className="filter-count">{filter.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default FilterBar;
