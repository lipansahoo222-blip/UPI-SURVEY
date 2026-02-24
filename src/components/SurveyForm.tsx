import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';
import { CheckCircle2, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';

interface Question {
  id: string;
  type: 'text' | 'choice';
  question: string;
  options?: string[];
  required?: boolean;
  condition?: {
    questionId: string;
    value: string;
  };
}

interface Survey {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export default function SurveyForm({ surveyId }: { surveyId: string }) {
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/surveys/${surveyId}`)
      .then(res => res.json())
      .then(data => {
        setSurvey(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load survey');
        setLoading(false);
      });
  }, [surveyId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error || !survey) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500">{error || 'Survey not found'}</div>
      </div>
    );
  }

  // Filter questions based on conditions
  const visibleQuestions = survey.questions.filter(q => {
    if (!q.condition) return true;
    return answers[q.condition.questionId] === q.condition.value;
  });

  const currentQuestion = visibleQuestions[currentStep];
  const isLastStep = currentStep === visibleQuestions.length - 1;
  const progress = ((currentStep + 1) / visibleQuestions.length) * 100;

  const handleNext = () => {
    if (currentQuestion.required && !answers[currentQuestion.id]) {
      // Simple validation feedback could go here
      return;
    }
    if (!isLastStep) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const responseId = uuidv4();
    try {
      const res = await fetch(`/api/surveys/${surveyId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: responseId, answers })
      });
      if (res.ok) {
        navigate(`/thank-you/${responseId}`);
      } else {
        throw new Error('Failed to submit');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to submit survey. Please try again.');
      setSubmitting(false);
    }
  };

  const isNextDisabled = currentQuestion.required && !answers[currentQuestion.id];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 md:py-24">
      <div className="mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-serif text-[var(--color-premium-ink)] mb-4">{survey.title}</h1>
        <p className="text-lg text-stone-500 font-light max-w-2xl mx-auto">{survey.description}</p>
      </div>

      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-premium-border)] overflow-hidden">
        <div className="h-1 bg-[var(--color-premium-border)] w-full">
          <motion.div 
            className="h-full bg-[var(--color-premium-ink)]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>

        <div className="p-8 md:p-16 min-h-[450px] flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex-1"
            >
              <div className="mb-10 text-center">
                <span className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-4 block">
                  Question {currentStep + 1} of {visibleQuestions.length}
                </span>
                <h2 className="text-3xl md:text-4xl font-serif text-[var(--color-premium-ink)] leading-tight">
                  {currentQuestion.question}
                  {currentQuestion.required && <span className="text-stone-400 ml-2 font-sans text-xl">*</span>}
                </h2>
              </div>

              {currentQuestion.type === 'text' && (
                <textarea
                  className="w-full p-6 rounded-2xl border border-[var(--color-premium-border)] focus:border-[var(--color-premium-ink)] focus:ring-1 focus:ring-[var(--color-premium-ink)] transition-all resize-none min-h-[160px] text-lg bg-stone-50/50"
                  placeholder="Type your answer here..."
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => setAnswers({ ...answers, [currentQuestion.id]: e.target.value })}
                  autoFocus
                />
              )}

              {currentQuestion.type === 'choice' && currentQuestion.options && (
                <div className="space-y-4 max-w-2xl mx-auto">
                  {currentQuestion.options.map((option) => (
                    <label
                      key={option}
                      className={`flex items-center p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${
                        answers[currentQuestion.id] === option
                          ? 'border-[var(--color-premium-ink)] bg-stone-50 shadow-sm'
                          : 'border-[var(--color-premium-border)] hover:border-stone-400 hover:bg-stone-50/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={currentQuestion.id}
                        value={option}
                        checked={answers[currentQuestion.id] === option}
                        onChange={(e) => setAnswers({ ...answers, [currentQuestion.id]: e.target.value })}
                        className="hidden"
                      />
                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center mr-5 transition-colors ${
                        answers[currentQuestion.id] === option ? 'border-[var(--color-premium-ink)]' : 'border-stone-300'
                      }`}>
                        {answers[currentQuestion.id] === option && (
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-3 h-3 bg-[var(--color-premium-ink)] rounded-full" 
                          />
                        )}
                      </div>
                      <span className={`text-lg transition-colors ${
                        answers[currentQuestion.id] === option ? 'text-[var(--color-premium-ink)] font-medium' : 'text-stone-600'
                      }`}>{option}</span>
                    </label>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-16 flex items-center justify-between pt-8 border-t border-[var(--color-premium-border)]">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0 || submitting}
              className="flex items-center px-6 py-3 text-stone-500 hover:text-[var(--color-premium-ink)] disabled:opacity-0 disabled:cursor-default transition-all duration-300 font-medium tracking-wide"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Previous
            </button>
            
            <button
              onClick={handleNext}
              disabled={isNextDisabled || submitting}
              className="flex items-center px-8 py-4 bg-[var(--color-premium-ink)] text-white rounded-full hover:bg-black disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 active:scale-[0.98] font-medium tracking-wide shadow-md hover:shadow-lg"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin mx-4" />
              ) : isLastStep ? (
                <>
                  Submit Survey
                  <CheckCircle2 className="w-5 h-5 ml-3" />
                </>
              ) : (
                <>
                  Next Question
                  <ChevronRight className="w-5 h-5 ml-3" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
