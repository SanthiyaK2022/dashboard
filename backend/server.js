/**
 * AI QA Email Classifier - Backend Server
 *
 * This server provides API endpoints for:
 * 1. Uploading CSV files containing email data
 * 2. Running AI QA validation on email classifications
 *
 * The system validates whether emails are correctly classified as "Bid" or "Non-Bid"
 * by comparing the existing Cowboy AI classification against an independent QA evaluator.
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const csvParser = require('csv-parser');
const { Readable } = require('stream');

const app = express();
const PORT = process.env.PORT || 5000;

// Configure multer for file uploads (in-memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());

/**
 * ===========================================================================
 * MOCK COWBOY AI CLASSIFIER
 * ===========================================================================
 *
 * This function simulates the existing Cowboy AI classification system.
 * In production, this would be replaced with actual Cowboy AI predictions
 * that are stored alongside the email data.
 *
 * For testing purposes, this mock uses simple keyword matching to simulate
 * realistic AI behavior with some intentional "mistakes" to demonstrate
 * the QA validation system.
 */
function mockCowboyAIClassifier(email) {
  const { email_subject, email_body, sender_email } = email;
  const content = `${email_subject} ${email_body}`.toLowerCase();

  // Keywords that typically indicate bid requests
  const bidKeywords = [
    'quote', 'rate', 'shipping', 'freight', 'load', 'truck',
    'availability', 'capacity', 'haul', 'transport', 'delivery',
    'shipment', 'pickup', 'drop', 'lane', 'rfq', 'bid'
  ];

  // Check for bid-related keywords
  const hasBidKeywords = bidKeywords.some(keyword => content.includes(keyword));

  // Simulate some classification decisions
  // Note: This mock intentionally has some edge cases that may differ from QA evaluation
  // to demonstrate the validation system
  if (hasBidKeywords) {
    // 90% chance to classify as Bid when keywords are present
    // This simulates realistic AI behavior where it might sometimes misclassify
    return Math.random() > 0.1 ? 'Bid' : 'Non-Bid';
  }

  return 'Non-Bid';
}

/**
 * ===========================================================================
 * AI QA EVALUATOR
 * ===========================================================================
 *
 * IMPORTANT: This evaluator operates INDEPENDENTLY from the Cowboy AI classifier.
 * It does NOT reference or reuse any prompts/logic from the classification system.
 *
 * The QA evaluator uses its own set of business rules to determine if an email
 * should be classified as a "Bid" or "Non-Bid".
 *
 * Business Rules for Bid Classification:
 * - A Bid MUST clearly request shipment, rate, or availability
 * - The email must have actionable shipping/logistics intent
 *
 * Non-Bid Classification:
 * - Marketing emails, newsletters, promotional content
 * - Spam or unsolicited commercial emails
 * - Status updates without rate/shipment requests
 * - General inquiries or clarifications
 * - Auto-replies, out-of-office messages
 *
 * Output Format:
 * {
 *   "qa_label": "Bid" | "Non-Bid",
 *   "reason": "short explanation",
 *   "confidence": "High" | "Medium" | "Low"
 * }
 */
function qaEvaluator(email) {
  const { email_subject, email_body, sender_email } = email;
  const subject = (email_subject || '').toLowerCase();
  const body = (email_body || '').toLowerCase();
  const content = `${subject} ${body}`;

  // =========================================================================
  // STEP 1: Check for clear Non-Bid indicators (high confidence exclusions)
  // =========================================================================

  // Auto-replies and system messages
  const autoReplyPatterns = [
    'out of office', 'automatic reply', 'auto-reply', 'auto reply',
    'do not reply', 'noreply', 'no-reply', 'unsubscribe',
    'this is an automated', 'automated message'
  ];

  if (autoReplyPatterns.some(pattern => content.includes(pattern))) {
    return {
      qa_label: 'Non-Bid',
      reason: 'Automated/system-generated message detected',
      confidence: 'High'
    };
  }

  // Marketing and promotional content
  const marketingPatterns = [
    'newsletter', 'subscribe', 'promotion', 'discount', 'special offer',
    'limited time', 'act now', 'click here', 'unsubscribe', 'marketing',
    'webinar', 'announcement', 'update your preferences'
  ];

  if (marketingPatterns.some(pattern => content.includes(pattern))) {
    return {
      qa_label: 'Non-Bid',
      reason: 'Marketing or promotional content identified',
      confidence: 'High'
    };
  }

  // Spam indicators
  const spamPatterns = [
    'winner', 'congratulations', 'claim your prize', 'free money',
    'urgent action required', 'verify your account', 'password reset',
    'suspicious activity', 'lottery', 'inheritance'
  ];

  if (spamPatterns.some(pattern => content.includes(pattern))) {
    return {
      qa_label: 'Non-Bid',
      reason: 'Spam or phishing content detected',
      confidence: 'High'
    };
  }

  // =========================================================================
  // STEP 2: Check for clear Bid indicators
  // =========================================================================

  // Strong bid indicators - explicit requests for rates/shipment/availability
  const strongBidPatterns = [
    'request for quote', 'rfq', 'need a rate', 'quote for',
    'looking for truck', 'need truck', 'looking for carrier',
    'available for', 'do you have capacity', 'can you haul',
    'shipment from', 'pickup at', 'deliver to', 'rate for',
    'load available', 'freight available', 'need shipping',
    'requesting quote', 'bid request', 'tender'
  ];

  // Check for strong bid patterns
  const hasStrongBidPattern = strongBidPatterns.some(pattern => content.includes(pattern));

  // Logistics-specific keywords that support bid classification
  const logisticsKeywords = [
    'freight', 'shipment', 'cargo', 'load', 'truck', 'carrier',
    'shipping', 'transport', 'haul', 'delivery', 'pickup',
    'origin', 'destination', 'lane', 'route', 'miles'
  ];

  // Rate/quote specific keywords
  const rateKeywords = [
    'rate', 'quote', 'price', 'cost', 'bid', 'estimate',
    'per mile', 'flat rate', 'all-in'
  ];

  // Count keyword matches
  const logisticsMatches = logisticsKeywords.filter(kw => content.includes(kw)).length;
  const rateMatches = rateKeywords.filter(kw => content.includes(kw)).length;

  // =========================================================================
  // STEP 3: Apply business rules to determine classification
  // =========================================================================

  // Strong bid pattern detected - high confidence bid
  if (hasStrongBidPattern) {
    return {
      qa_label: 'Bid',
      reason: 'Contains explicit request for quote, rate, or availability',
      confidence: 'High'
    };
  }

  // Multiple logistics keywords + rate keywords = likely bid
  if (logisticsMatches >= 2 && rateMatches >= 1) {
    return {
      qa_label: 'Bid',
      reason: 'Contains logistics context with rate/pricing discussion',
      confidence: 'Medium'
    };
  }

  // Some logistics keywords but no clear rate request - needs review
  if (logisticsMatches >= 2 && rateMatches === 0) {
    return {
      qa_label: 'Non-Bid',
      reason: 'Logistics content without explicit rate or availability request',
      confidence: 'Low'
    };
  }

  // =========================================================================
  // STEP 4: Check for clarification/follow-up patterns (Non-Bid)
  // =========================================================================

  const clarificationPatterns = [
    'thank you for', 'thanks for', 'received your', 'confirming',
    'as discussed', 'following up', 'just checking', 'update on',
    'status of', 'question about', 'clarification'
  ];

  if (clarificationPatterns.some(pattern => content.includes(pattern))) {
    // Could be follow-up on a bid, but not a new bid request itself
    return {
      qa_label: 'Non-Bid',
      reason: 'Follow-up, confirmation, or clarification email',
      confidence: 'Medium'
    };
  }

  // =========================================================================
  // STEP 5: Default classification
  // =========================================================================

  // If we reach here, the email doesn't have clear bid or non-bid indicators
  return {
    qa_label: 'Non-Bid',
    reason: 'No clear bid request or logistics action identified',
    confidence: 'Low'
  };
}

/**
 * ===========================================================================
 * PLACEHOLDER FOR REAL CLAUDE API INTEGRATION
 * ===========================================================================
 *
 * This function shows where the real Claude API would be integrated
 * for production use. The current implementation uses rule-based logic,
 * but this can be replaced with actual AI evaluation.
 *
 * To integrate Claude API:
 * 1. Install @anthropic-ai/sdk: npm install @anthropic-ai/sdk
 * 2. Set ANTHROPIC_API_KEY environment variable
 * 3. Replace the qaEvaluator function with this implementation
 */
async function qaEvaluatorWithClaudeAPI(email) {
  // PLACEHOLDER: Uncomment and configure for production use
  /*
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic();

  const prompt = `You are a QA evaluator for email classification. Analyze the following email and determine if it should be classified as "Bid" or "Non-Bid".

Business Rules:
- A "Bid" email MUST clearly request shipment, rate, or availability for logistics/freight services
- "Non-Bid" includes: marketing emails, spam, status updates, clarifications, auto-replies

Email Details:
- Subject: ${email.email_subject}
- Body: ${email.email_body}
- Sender: ${email.sender_email}

Respond ONLY with valid JSON in this exact format:
{
  "qa_label": "Bid" or "Non-Bid",
  "reason": "brief explanation (max 50 words)",
  "confidence": "High", "Medium", or "Low"
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    messages: [{ role: 'user', content: prompt }]
  });

  return JSON.parse(response.content[0].text);
  */

  // Currently using rule-based evaluation
  return qaEvaluator(email);
}

/**
 * Parse CSV buffer into array of email objects
 */
function parseCSV(buffer) {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(buffer.toString());

    stream
      .pipe(csvParser())
      .on('data', (data) => {
        // Normalize field names (handle different CSV formats)
        const email = {
          email_id: data.email_id || data.id || data.ID || `email_${results.length + 1}`,
          email_subject: data.email_subject || data.subject || data.Subject || '',
          email_body: data.email_body || data.body || data.Body || '',
          sender_email: data.sender_email || data.sender || data.from || data.From || '',
          receiver_email: data.receiver_email || data.receiver || data.to || data.To || ''
        };
        results.push(email);
      })
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

/**
 * Process a single email through the validation pipeline
 */
async function processEmail(email) {
  // Get Cowboy AI classification (mocked)
  const cowboyLabel = mockCowboyAIClassifier(email);

  // Get independent QA evaluation
  const qaResult = await qaEvaluatorWithClaudeAPI(email);

  // Compare results and determine test outcome
  const testResult = cowboyLabel === qaResult.qa_label ? 'PASS' : 'FAIL';

  // Determine if needs review (low confidence or mismatch)
  const needsReview = qaResult.confidence === 'Low' || testResult === 'FAIL';

  return {
    email_id: email.email_id,
    email_subject: email.email_subject,
    cowboy_ai_label: cowboyLabel,
    qa_ai_verdict: qaResult.qa_label,
    test_result: testResult,
    reason: qaResult.reason,
    confidence: qaResult.confidence,
    needs_review: needsReview
  };
}

// ===========================================================================
// API ENDPOINTS
// ===========================================================================

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI QA Email Classifier API is running' });
});

/**
 * Upload and validate CSV file
 *
 * POST /api/validate
 * Body: multipart/form-data with 'file' field containing CSV
 *
 * Returns: Array of validation results for each email
 */
app.post('/api/validate', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Parse CSV
    const emails = await parseCSV(req.file.buffer);

    // Validate record count (max 200)
    if (emails.length > 200) {
      return res.status(400).json({
        error: `CSV contains ${emails.length} records. Maximum allowed is 200.`
      });
    }

    if (emails.length === 0) {
      return res.status(400).json({ error: 'CSV file is empty or has no valid records' });
    }

    // Process all emails through the validation pipeline
    const results = await Promise.all(emails.map(email => processEmail(email)));

    // Calculate summary statistics
    const totalEmails = results.length;
    const passed = results.filter(r => r.test_result === 'PASS').length;
    const failed = results.filter(r => r.test_result === 'FAIL').length;
    const needsReview = results.filter(r => r.needs_review).length;
    const accuracy = totalEmails > 0 ? ((passed / totalEmails) * 100).toFixed(1) : 0;

    res.json({
      summary: {
        total_emails: totalEmails,
        passed,
        failed,
        needs_review: needsReview,
        accuracy_percentage: parseFloat(accuracy)
      },
      results
    });

  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

/**
 * Get sample CSV template
 */
app.get('/api/template', (req, res) => {
  const template = `email_id,email_subject,email_body,sender_email,receiver_email
E001,Request for Quote - Chicago to Dallas,We need a rate for 40000 lbs dry van shipment from Chicago IL to Dallas TX. Pickup date flexible next week. Please provide your best rate.,shipper@company.com,carrier@logistics.com
E002,Newsletter - March Industry Updates,Check out the latest trends in logistics and supply chain management. Click here to read more!,marketing@newsletter.com,subscriber@company.com
E003,Truck Availability Inquiry,Do you have any trucks available for a dedicated lane from Atlanta to Miami? Looking for consistent capacity.,dispatch@shipper.com,capacity@carrier.com`;

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="email_template.csv"');
  res.send(template);
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({ error: error.message || 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`AI QA Email Classifier API running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
