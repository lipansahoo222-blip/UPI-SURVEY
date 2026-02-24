import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('survey.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS surveys (
    id TEXT PRIMARY KEY,
    title TEXT,
    description TEXT,
    questions TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS responses (
    id TEXT PRIMARY KEY,
    surveyId TEXT,
    answers TEXT,
    submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(surveyId) REFERENCES surveys(id)
  );
`);

// Seed initial survey
const initialSurvey = {
  id: 'survey-1',
  title: 'UPI Research Survey',
  description: 'A professional research survey on UPI usage, perception, and impact.',
  questions: JSON.stringify([
    {
      id: 'q1',
      type: 'choice',
      question: 'Field of Study',
      options: ['Commerce', 'Science', 'Arts', 'Engineering', 'Management', 'Other'],
      required: true,
    },
    {
      id: 'q2',
      type: 'choice',
      question: 'Year of Study',
      options: ['1st Year', '2nd Year', '3rd Year', 'PG'],
      required: true,
    },
    {
      id: 'q3',
      type: 'choice',
      question: 'Age Group',
      options: ['18–20', '21–23', '24+'],
      required: true,
    },
    {
      id: 'q4',
      type: 'choice',
      question: 'Do you use UPI?',
      options: ['Yes', 'No'],
      required: true,
    },
    {
      id: 'q5',
      type: 'choice',
      question: 'Which UPI app do you primarily use?',
      options: ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'Others'],
      required: true,
      condition: { questionId: 'q4', value: 'Yes' }
    },
    {
      id: 'q6',
      type: 'choice',
      question: 'How often do you use UPI?',
      options: ['Daily', 'Weekly', 'Occasionally', 'Rarely'],
      required: true,
      condition: { questionId: 'q4', value: 'Yes' }
    },
    {
      id: 'q7',
      type: 'choice',
      question: 'What do you mostly use UPI for?',
      options: ['Shopping', 'Bill Payments', 'Peer Transfers', 'Online Orders', 'All of the above'],
      required: true,
      condition: { questionId: 'q4', value: 'Yes' }
    },
    {
      id: 'q8',
      type: 'choice',
      question: 'UPI is more convenient than cash.',
      options: ['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree'],
      required: true,
    },
    {
      id: 'q9',
      type: 'choice',
      question: 'UPI is secure for transactions.',
      options: ['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree'],
      required: true,
    },
    {
      id: 'q10',
      type: 'choice',
      question: 'UPI has changed my spending habits.',
      options: ['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree'],
      required: true,
    },
    {
      id: 'q11',
      type: 'choice',
      question: 'Have you ever faced fraud or transaction failure?',
      options: ['Yes', 'No'],
      required: true,
    },
    {
      id: 'q12',
      type: 'choice',
      question: 'Overall satisfaction with UPI',
      options: ['1 - Very Dissatisfied', '2 - Dissatisfied', '3 - Neutral', '4 - Satisfied', '5 - Very Satisfied'],
      required: true,
    }
  ])
};

db.prepare('INSERT OR REPLACE INTO surveys (id, title, description, questions) VALUES (?, ?, ?, ?)').run(
  initialSurvey.id, initialSurvey.title, initialSurvey.description, initialSurvey.questions
);

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-admin-key-for-demo';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // API Routes
  
  // Admin Login
  app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    // Simple hardcoded password for demo
    if (password === 'admin123') {
      const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
      res.cookie('admin_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid password' });
    }
  });

  app.post('/api/admin/logout', (req, res) => {
    res.clearCookie('admin_token');
    res.json({ success: true });
  });

  // Middleware to check admin auth
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.cookies.admin_token;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      jwt.verify(token, JWT_SECRET);
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  app.get('/api/admin/check', requireAdmin, (req, res) => {
    res.json({ success: true });
  });

  // Get Survey
  app.get('/api/surveys/:id', (req, res) => {
    const survey = db.prepare('SELECT * FROM surveys WHERE id = ?').get(req.params.id) as any;
    if (!survey) return res.status(404).json({ error: 'Survey not found' });
    
    res.json({
      ...survey,
      questions: JSON.parse(survey.questions)
    });
  });

  // Submit Response
  app.post('/api/surveys/:id/responses', (req, res) => {
    const { id: responseId, answers } = req.body;
    const surveyId = req.params.id;
    
    try {
      db.prepare('INSERT INTO responses (id, surveyId, answers) VALUES (?, ?, ?)').run(
        responseId, surveyId, JSON.stringify(answers)
      );
      res.json({ success: true, id: responseId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to save response' });
    }
  });

  // Admin: Get Responses
  app.get('/api/admin/surveys/:id/responses', requireAdmin, (req, res) => {
    const responses = db.prepare('SELECT * FROM responses WHERE surveyId = ? ORDER BY submittedAt DESC').all(req.params.id) as any[];
    res.json(responses.map(r => ({
      ...r,
      answers: JSON.parse(r.answers)
    })));
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
