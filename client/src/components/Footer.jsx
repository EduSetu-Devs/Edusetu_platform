import React from 'react';
import { Link } from 'react-router';
import { GraduationCap, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-20 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white" aria-hidden="true">
            <GraduationCap className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-slate-700">EduSetu</span>
          <span aria-hidden="true">•</span>
          <span>Education Communication Platform</span>
        </div>

        <nav aria-label="Legal" className="flex items-center space-x-4">
          <Link
            to="/terms"
            className="font-semibold text-slate-600 hover:text-indigo-600 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            Terms
          </Link>
          <Link
            to="/privacy"
            className="font-semibold text-slate-600 hover:text-indigo-600 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            Privacy
          </Link>
          <span className="flex items-center space-x-1">
            <span>Architected with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" aria-hidden="true" />
            <span>for clean &amp; scalable learning</span>
          </span>
        </nav>

        <div className="text-center sm:text-right">
          <span>Crafted by <strong className="text-slate-700">Arjit Katiyar, Vedant Sharma, Chandan Yadav &amp; Vishal Mauray</strong></span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
