import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { getMyChildren, getChildSessions } from '../services/parentService';

const ParentLearningHistory = ({ onNavigateBack }) => {
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState('');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadChildren = async () => {
    setError('');
    const result = await getMyChildren();
    if (!result.success) {
      setChildren([]);
      setSelected('');
      setSessions([]);
      setError(result.error || 'Failed to load linked children');
      setLoading(false);
      return;
    }
    const list = Array.isArray(result.data?.children) ? result.data.children : [];
    setChildren(list);
    if (list[0]) {
      loadSessions(list[0].studentId);
    } else {
      setSelected('');
      setSessions([]);
      setLoading(false);
    }
  };

  const loadSessions = async (studentId) => {
    setSelected(String(studentId));
    setLoading(true);
    setError('');
    const result = await getChildSessions(studentId);
    if (result.success) {
      setSessions(Array.isArray(result.data?.sessions) ? result.data.sessions : []);
    } else {
      setSessions([]);
      setError(result.error || 'Failed to load class history');
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) loadChildren();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto my-6 px-4 space-y-6">
      <div>
        <button
          onClick={onNavigateBack}
          className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal hover:text-charcoal mb-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </button>
        <h1 className="text-3xl font-black text-slate-900">Child Learning History</h1>
        <p className="text-sm text-slate-500 mt-1">Authorized class attendance, notes, feedback, and session history.</p>
      </div>

      {children.length > 0 && (
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-600">Select Child:</label>
          <select
            value={selected}
            onChange={(event) => loadSessions(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold shadow-xs"
          >
            {children.map((child) => (
              <option key={child.studentId} value={child.studentId}>
                {child.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-charcoal">{error}</p>}

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="w-8 h-8 text-charcoal mx-auto" />
          <p className="text-xs text-slate-400 mt-2">Loading learning history...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          No class history available.
        </div>
      ) : (
        <div className="grid gap-4">
          {sessions.map((item) => (
            <article key={item.sessionId} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-emerald-200 transition-all">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">{item.topic}</h2>
                  <p className="text-xs text-slate-600 mt-0.5">{item.subject || 'Class'} · {item.teacher}</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-charcoal text-xs font-black border border-emerald-200">
                  {item.status}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                <span>Date: <strong className="text-slate-800">{item.scheduledDate || 'Recorded'}</strong></span>
                <span>Attendance: <strong className="text-charcoal font-bold">{item.studentAttendanceStatus}</strong></span>
                <span>Attended: <strong className="text-slate-800">{item.studentAttendanceMinutes} min</strong></span>
                <span>Feedback: <strong className="text-charcoal">{item.feedback?.understandingLevel || 'Pending'}</strong></span>
              </div>
              {item.feedback?.feedback && (
                <div className="mt-3 text-xs bg-charcoal/50 p-3 rounded-xl border border-indigo-100/50">
                  <p className="font-bold text-charcoal text-[11px] mb-0.5">Teacher's Evaluation:</p>
                  <p className="text-charcoal">{item.feedback.feedback}</p>
                </div>
              )}
              {item.note?.content && (
                <div className="mt-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                  <p className="font-bold text-slate-700 text-[11px] mb-0.5">Session Key Points & Homework:</p>
                  <p className="text-slate-600 whitespace-pre-wrap">{item.note.content}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default ParentLearningHistory;



