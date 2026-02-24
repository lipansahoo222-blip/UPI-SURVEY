import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, ArrowLeft } from 'lucide-react';

export default function ThankYou() {
  const { id } = useParams();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-premium-bg)] p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-10 text-center border border-[var(--color-premium-border)]"
      >
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-[var(--color-premium-border)]"
        >
          <CheckCircle2 className="w-10 h-10 text-[var(--color-premium-ink)]" />
        </motion.div>
        
        <h1 className="text-3xl font-serif text-[var(--color-premium-ink)] mb-4 tracking-tight">
          Response Recorded
        </h1>
        
        <p className="text-stone-500 mb-8 text-lg font-light">
          Thank you for participating in our research survey. Your insights are invaluable.
        </p>

        <div className="bg-stone-50/50 rounded-2xl p-6 mb-8 border border-[var(--color-premium-border)]">
          <p className="text-xs text-stone-400 uppercase tracking-widest font-semibold mb-2">
            Confirmation ID
          </p>
          <p className="font-mono text-stone-600 font-medium break-all text-sm">
            {id}
          </p>
        </div>

        <Link 
          to="/"
          className="inline-flex items-center text-stone-500 font-medium hover:text-[var(--color-premium-ink)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Submit another response
        </Link>
      </motion.div>
    </div>
  );
}
