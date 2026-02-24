/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import SurveyForm from './components/SurveyForm';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import ThankYou from './components/ThankYou';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[var(--color-premium-bg)] text-[var(--color-premium-ink)] font-sans selection:bg-[var(--color-premium-ink)] selection:text-[var(--color-premium-bg)]">
        <Routes>
          <Route path="/" element={<SurveyForm surveyId="survey-1" />} />
          <Route path="/thank-you/:id" element={<ThankYou />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard surveyId="survey-1" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
