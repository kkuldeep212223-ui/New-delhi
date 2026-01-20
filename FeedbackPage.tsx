
import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

const FeedbackPage: React.FC = () => {
  const navigate = useNavigate();
  const [subject, setSubject] = useState('');
  const [matter, setMatter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matter.split(' ').length > 100) {
      alert("Matter cannot exceed 100 words.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      alert("Feedback submitted for review! Thank you.");
      navigate(-1);
    }, 1500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white">
      <div className="p-4 flex items-center space-x-4 border-b border-white/5 sticky top-0 bg-[#000521] z-50">
         <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/5 rounded-full transition-all active:scale-90">
           <svg className="w-6 h-6 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
           </svg>
         </button>
         <h1 className="font-black text-sm uppercase tracking-widest">Feedback</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-8 animate-in fade-in duration-500">
        <div>
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 ml-2">Subject</label>
          <input 
            type="text" 
            value={subject}
            onChange={e => setSubject(e.target.value)}
            className="w-full bg-[#000a3d] border border-white/5 rounded-2xl px-6 py-4 text-sm font-black text-white outline-none focus:border-teal-500 transition-all shadow-xl"
            placeholder="What is this regarding?"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 ml-2">Matter (Max 100 words)</label>
          <textarea 
            rows={8}
            value={matter}
            onChange={e => setMatter(e.target.value)}
            className="w-full bg-[#000a3d] border border-white/5 rounded-3xl px-6 py-5 text-sm font-black text-white outline-none focus:border-teal-500 transition-all shadow-xl resize-none"
            placeholder="Describe your issue or suggestion..."
            required
          ></textarea>
          <div className="flex justify-end mt-2">
             <span className={`text-[10px] font-black uppercase ${matter.split(' ').length > 100 ? 'text-red-500' : 'text-gray-600'}`}>
               Words: {matter.trim() ? matter.trim().split(/\s+/).length : 0} / 100
             </span>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={submitting}
          className="w-full bg-gradient-to-r from-teal-400 to-teal-600 text-[#000521] py-5 rounded-full font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default FeedbackPage;
