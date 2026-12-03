import React from 'react';
import { Plus, Loader2, BookOpen, Trash2 } from 'lucide-react';

const AdminSubjectsTab = ({
  subjects,
  isLoadingSubjects,
  onOpenAddSubject,
  onDeleteSubject
}) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-slate-900">Curriculum Subjects</h3>
          <p className="text-xs text-slate-500">Manage institutional academic courses and course codes.</p>
        </div>

        <button
          onClick={onOpenAddSubject}
          className="px-3 py-1.5 bg-coral hover:bg-coral text-white rounded-xl text-xs font-bold flex items-center space-x-1 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Subject</span>
        </button>
      </div>

      {isLoadingSubjects ? (
        <div className="py-16 text-center">
          <Loader2 className="w-6 h-6 text-charcoal mx-auto" />
        </div>
      ) : subjects.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <BookOpen className="w-8 h-8 mx-auto text-slate-300 mb-2" />
          <p className="text-xs font-bold text-slate-600">No subjects configured</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
              <tr>
                <th className="pb-3">Subject Code</th>
                <th className="pb-3">Subject Name</th>
                <th className="pb-3">Description</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {subjects.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50">
                  <td className="py-3 font-mono font-bold text-charcoal">{sub.code}</td>
                  <td className="py-3 font-bold text-slate-900">{sub.name}</td>
                  <td className="py-3 text-slate-500">{sub.description || 'Core Subject'}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => onDeleteSubject(sub.id)}
                      className="p-1 text-slate-400 hover:text-charcoal rounded ml-auto"
                      title="Delete subject"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminSubjectsTab;
