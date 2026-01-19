# AI QA Email Classifier

A production-ready web application for AI QA validation of email bid classification. This tool allows QA engineers to upload CSV files containing email data and automatically validate whether each email is correctly classified as "Bid" or "Non-Bid" by comparing the existing AI classification against an independent QA evaluator.

## Features

- **CSV File Upload**: Upload up to 200 email records for validation
- **AI QA Validation**: Independent AI evaluation of email classifications
- **Results Dashboard**: Clean, professional UI showing validation results
- **Filtering**: Filter results by PASS, FAIL, or Needs Review
- **Summary Statistics**: Quick overview of total emails, pass/fail counts, and accuracy percentage
- **Detailed Explanations**: Human-readable reasons for each validation result

## Architecture

```
dashboard/
├── backend/                 # Node.js Express API
│   ├── server.js           # Main server with validation logic
│   └── package.json
├── frontend/               # React frontend application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.js/.css
│   │   │   ├── SummaryCards.js/.css
│   │   │   ├── FilterBar.js/.css
│   │   │   └── ResultsTable.js/.css
│   │   ├── App.js/.css
│   │   ├── index.js/.css
│   └── package.json
├── sample_emails.csv       # Sample test data
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 16+ installed
- npm or yarn package manager

### Installation

1. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

1. **Start the backend server (Terminal 1):**
   ```bash
   cd backend
   npm start
   ```
   The API will run on http://localhost:5000

2. **Start the frontend development server (Terminal 2):**
   ```bash
   cd frontend
   npm start
   ```
   The UI will open at http://localhost:3000

### Usage

1. Open http://localhost:3000 in your browser
2. Upload a CSV file (or use the provided `sample_emails.csv`)
3. Click "Run AI Validation"
4. Review the results using the filters to focus on specific outcomes

## CSV Format

The application expects CSV files with the following columns:

| Column | Description |
|--------|-------------|
| email_id | Unique identifier for the email |
| email_subject | Subject line of the email |
| email_body | Body content of the email |
| sender_email | Sender's email address |
| receiver_email | Recipient's email address |

Example:
```csv
email_id,email_subject,email_body,sender_email,receiver_email
E001,Request for Quote,We need a rate for shipment...,shipper@company.com,carrier@logistics.com
```

## Validation Logic

### Cowboy AI Classifier (Mock)

The mock Cowboy AI classifier simulates the existing production AI system. In production, this would be replaced with actual stored classifications.

### QA Evaluator (Independent)

The QA evaluator operates **independently** from the Cowboy AI classifier and uses its own business rules:

**Bid Classification Criteria:**
- Explicit request for quote, rate, or availability
- Clear shipment/logistics intent with pricing discussion
- Load postings with rate information

**Non-Bid Classification Criteria:**
- Marketing emails and newsletters
- Spam and phishing attempts
- Status updates and confirmations
- Auto-replies and system notifications
- General inquiries without rate requests

### Test Results

- **PASS**: Cowboy AI label matches QA evaluator verdict
- **FAIL**: Classifications do not match
- **Needs Review**: Low confidence or failed validation

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/validate` | POST | Upload CSV and run validation |
| `/api/template` | GET | Download sample CSV template |

## Integrating Real Claude API

The application includes a placeholder for Claude API integration. To enable real AI evaluation:

1. Install the Anthropic SDK:
   ```bash
   npm install @anthropic-ai/sdk
   ```

2. Set your API key:
   ```bash
   export ANTHROPIC_API_KEY=your_api_key_here
   ```

3. Uncomment and configure the `qaEvaluatorWithClaudeAPI` function in `backend/server.js`

## Technology Stack

- **Frontend**: React 18
- **Backend**: Node.js with Express
- **File Processing**: multer, csv-parser
- **Styling**: Custom CSS with CSS variables

## Development Notes

- No authentication required (internal QA tool)
- No database needed (in-memory processing)
- Maximum 200 records per CSV file
- All processing happens server-side

## License

Internal use only - AI QA validation tool
