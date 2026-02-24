import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  Download, LogOut, Users, Activity, FileText, Loader2, Search
} from 'lucide-react';

interface Response {
  id: string;
  surveyId: string;
  answers: Record<string, string>;
  submittedAt: string;
}

export default function AdminDashboard({ surveyId }: { surveyId: string }) {
  const [responses, setResponses] = useState<Response[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/admin/surveys/${surveyId}/responses`)
      .then(res => {
        if (res.status === 401) {
          navigate('/admin/login');
          throw new Error('Unauthorized');
        }
        return res.json();
      })
      .then(data => {
        setResponses(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load responses');
        setLoading(false);
      });
  }, [surveyId, navigate]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    navigate('/admin/login');
  };

  const exportCSV = () => {
    if (responses.length === 0) return;
    
    const headers = ['Response ID', 'Submitted At', ...Object.keys(responses[0].answers)];
    const csvContent = [
      headers.join(','),
      ...responses.map(r => [
        r.id,
        new Date(r.submittedAt).toISOString(),
        ...Object.values(r.answers).map(v => `"${String(v).replace(/"/g, '""')}"`)
      ].join(','))
    ].join('\\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `survey-responses-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  // Analytics Data Prep
  const fieldData = responses.reduce((acc, r) => {
    const field = r.answers['q1'] || 'Not Answered';
    acc[field] = (acc[field] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const fieldChartData = Object.entries(fieldData).map(([name, value]) => ({ name, value }));

  const appData = responses.reduce((acc, r) => {
    const app = r.answers['q5'] || 'Not Answered';
    acc[app] = (acc[app] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const appChartData = Object.entries(appData).map(([name, value]) => ({ name, value }));
  const COLORS = ['#1A1A1A', '#5A5A40', '#8C8C73', '#D4D4C7', '#EAE8E3'];

  const filteredResponses = responses.filter(r => 
    r.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    Object.values(r.answers).some(a => String(a).toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[var(--color-premium-bg)] text-[var(--color-premium-ink)] p-6 md:p-12 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6">
          <div>
            <h1 className="text-4xl font-serif tracking-tight text-[var(--color-premium-ink)]">Survey Dashboard</h1>
            <p className="text-stone-500 mt-2 font-light">Real-time analytics and response management</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={exportCSV}
              className="flex items-center px-5 py-2.5 bg-white border border-[var(--color-premium-border)] text-stone-700 rounded-full hover:bg-stone-50 transition-all shadow-sm font-medium tracking-wide text-sm"
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center px-5 py-2.5 bg-[var(--color-premium-ink)] text-white rounded-full hover:bg-black transition-all shadow-sm font-medium tracking-wide text-sm"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-premium-border)]"
          >
            <div className="flex items-center gap-5 mb-2">
              <div className="w-12 h-12 bg-stone-100 text-[var(--color-premium-ink)] rounded-2xl flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest">Total Responses</p>
                <h3 className="text-4xl font-serif text-[var(--color-premium-ink)] mt-1">{responses.length}</h3>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-premium-border)]"
          >
            <div className="flex items-center gap-5 mb-2">
              <div className="w-12 h-12 bg-stone-100 text-[var(--color-premium-ink)] rounded-2xl flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest">Completion Rate</p>
                <h3 className="text-4xl font-serif text-[var(--color-premium-ink)] mt-1">100%</h3>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-premium-border)]"
          >
            <div className="flex items-center gap-5 mb-2">
              <div className="w-12 h-12 bg-stone-100 text-[var(--color-premium-ink)] rounded-2xl flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest">Latest Submission</p>
                <h3 className="text-xl font-serif text-[var(--color-premium-ink)] mt-2">
                  {responses.length > 0 ? new Date(responses[0].submittedAt).toLocaleDateString() : 'N/A'}
                </h3>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-premium-border)]"
          >
            <h3 className="text-2xl font-serif text-[var(--color-premium-ink)] mb-8">Field of Study</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fieldChartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAE8E3" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 12 }} />
                  <RechartsTooltip 
                    cursor={{ fill: '#F9F8F6' }}
                    contentStyle={{ borderRadius: '16px', border: '1px solid #EAE8E3', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.05)' }}
                  />
                  <Bar dataKey="value" fill="#1A1A1A" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-premium-border)]"
          >
            <h3 className="text-2xl font-serif text-[var(--color-premium-ink)] mb-8">Primary UPI App</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={appChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {appChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-premium-border)] overflow-hidden"
        >
          <div className="p-8 border-b border-[var(--color-premium-border)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h3 className="text-2xl font-serif text-[var(--color-premium-ink)]">Recent Responses</h3>
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
              <input 
                type="text"
                placeholder="Search responses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-full border border-[var(--color-premium-border)] focus:ring-1 focus:ring-[var(--color-premium-ink)] focus:border-[var(--color-premium-ink)] transition-all text-sm bg-stone-50/50"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50/50 border-b border-[var(--color-premium-border)]">
                  <th className="py-5 px-8 text-xs font-semibold text-stone-400 uppercase tracking-widest">ID</th>
                  <th className="py-5 px-8 text-xs font-semibold text-stone-400 uppercase tracking-widest">Date</th>
                  <th className="py-5 px-8 text-xs font-semibold text-stone-400 uppercase tracking-widest">Field</th>
                  <th className="py-5 px-8 text-xs font-semibold text-stone-400 uppercase tracking-widest">Uses UPI</th>
                  <th className="py-5 px-8 text-xs font-semibold text-stone-400 uppercase tracking-widest">Primary App</th>
                  <th className="py-5 px-8 text-xs font-semibold text-stone-400 uppercase tracking-widest">Satisfaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-premium-border)]">
                {filteredResponses.map((response) => (
                  <tr key={response.id} className="hover:bg-stone-50/50 transition-colors">
                    <td className="py-5 px-8 text-sm font-mono text-stone-400">
                      {response.id.substring(0, 8)}...
                    </td>
                    <td className="py-5 px-8 text-sm text-stone-600">
                      {new Date(response.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="py-5 px-8 text-sm text-stone-600">
                      <span className="truncate max-w-[200px] block" title={response.answers['q1']}>
                        {response.answers['q1'] || '-'}
                      </span>
                    </td>
                    <td className="py-5 px-8 text-sm text-stone-600">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200">
                        {response.answers['q4'] || '-'}
                      </span>
                    </td>
                    <td className="py-5 px-8 text-sm text-stone-600">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200">
                        {response.answers['q5'] || '-'}
                      </span>
                    </td>
                    <td className="py-5 px-8 text-sm text-stone-600">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200">
                        {response.answers['q12']?.split(' - ')[0] || '-'}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredResponses.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-stone-400">
                      No responses found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
