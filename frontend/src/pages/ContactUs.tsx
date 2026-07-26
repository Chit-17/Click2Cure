import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, Mail, Phone, MapPin, Send } from 'lucide-react';

export const ContactUs: React.FC = () => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Thank you for contacting Click2Cure! We will get back to you shortly.');
  };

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
          <Link to="/about" className="text-sm font-semibold text-gray-600 hover:text-brand transition">About Us</Link>
          <Link to="/login" className="text-sm font-semibold text-brand transition">Log In</Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto py-16 px-6 grid grid-cols-1 md:grid-cols-2 gap-12 text-left flex-1 items-start">
        {/* Info Side */}
        <div className="space-y-6">
          <h1 className="text-4xl font-extrabold text-gray-900">Get in touch</h1>
          <p className="text-gray-600">
            Have questions about doctor schedules, appointments, or administrative controls? Send us a message and our support team will reply within 24 hours.
          </p>

          <div className="space-y-4 pt-4">
            <div className="flex items-center space-x-4">
              <div className="bg-brand/10 p-3 rounded-xl text-brand"><Mail size={20} /></div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">Email Support</p>
                <p className="text-sm font-bold text-gray-700">support@click2cure.com</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-brand/10 p-3 rounded-xl text-brand"><Phone size={20} /></div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">Call Hotline</p>
                <p className="text-sm font-bold text-gray-700">+91 99999 99999</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-brand/10 p-3 rounded-xl text-brand"><MapPin size={20} /></div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">Office Location</p>
                <p className="text-sm font-bold text-gray-700">Mumbai, Maharashtra, India</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-md space-y-4">
          <h3 className="text-2xl font-bold text-gray-800">Send Message</h3>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Your Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
              placeholder="Chitrank Keni"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email Address</label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
              placeholder="chitrank@keni.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Message Content</label>
            <textarea
              required
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition resize-none"
              placeholder="How can we help you?"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <Send size={18} />
            <span>Send Message</span>
          </button>
        </form>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-6 text-center text-sm border-t border-white/10 mt-auto">
        <p>© {new Date().getFullYear()} Click2Cure. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default ContactUs;
