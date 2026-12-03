import React from 'react';
import { GraduationCap, Heart } from 'lucide-react';

const Footer = ({ onNavigate }) => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-20 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <GraduationCap className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-slate-700">EduSetu</span>
          <span>•</span>
          <span>Education Communication Platform</span>
        </div>

        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={() => onNavigate?.('terms')}
            className="font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('privacy')}
            className="font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Privacy
          </button>
          <span className="flex items-center space-x-1">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
            <span>for better learning</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span>Crafted by <strong className="text-slate-700">Arjit Katiyar, Vedant Sharma, Chandan Yadav &amp; Vishal Mauray</strong></span>
          <a href="https://github.com/your-org/edusetu" target="_blank" rel="noopener noreferrer" className="flex items-center space-x-1 text-slate-500 hover:text-slate-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.17c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.74.08-.74 1.2.09 1.84 1.23 1.84 1.23 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.96 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.16 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 013-.4c1.02.01 2.05.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.64.25 2.86.12 3.16.77.84 1.23 1.91 1.23 3.22 0 4.64-2.81 5.66-5.49 5.96.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12.01 12.01 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
