import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, CheckCircle2, Award, Flame } from 'lucide-react';

export const AboutUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Navigation */}
      <nav className="w-full py-4 px-6 sm:px-12 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div className="flex items-center space-x-3">
          <HeartPulse className="text-brand h-8 w-8" />
          <span className="text-2xl font-bold bg-gradient-to-r from-brand to-primary text-transparent bg-clip-text">
            Click2Cure
          </span>
        </div>
        <div className="flex space-x-4">
          <Link to="/" className="text-sm font-semibold text-gray-600 hover:text-brand transition">Home</Link>
          <Link to="/contact" className="text-sm font-semibold text-gray-600 hover:text-brand transition">Contact</Link>
          <Link to="/login" className="text-sm font-semibold text-brand transition">Log In</Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto py-16 px-6 space-y-12 text-left flex-1">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-extrabold text-gray-900">About Click2Cure</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Providing a reliable link between specialized medical experts and patients in need of immediate consulting.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-md space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed">
            Click2Cure is committed to accelerating patient-to-doctor connection. By designing clean, scalable schedules and real-time appointment checkouts, we ensure zero delay when it comes to consulting medical specialists. Our platform eliminates long queues, double-bookings, and manual reception logs.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            <div className="flex items-start space-x-3">
              <div className="bg-brand/10 p-2 rounded-lg text-brand mt-1"><CheckCircle2 size={18} /></div>
              <div>
                <h4 className="font-bold text-gray-800 text-sm">Verified Doctors</h4>
                <p className="text-xs text-gray-500 mt-1">Every registered medical practitioner is manually audited by admin credentials.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-brand/10 p-2 rounded-lg text-brand mt-1"><Award size={18} /></div>
              <div>
                <h4 className="font-bold text-gray-800 text-sm">Instant Bookings</h4>
                <p className="text-xs text-gray-500 mt-1">Book slots for sessions, retrieve receipt receipts, and manage bookings instantly.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-brand/10 p-2 rounded-lg text-brand mt-1"><Flame size={18} /></div>
              <div>
                <h4 className="font-bold text-gray-800 text-sm">No Waiting</h4>
                <p className="text-xs text-gray-500 mt-1">Get immediate reminders of session dates and times right from your personal dashboard.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-6 text-center text-sm border-t border-white/10 mt-auto">
        <p>© {new Date().getFullYear()} Click2Cure. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AboutUs;
