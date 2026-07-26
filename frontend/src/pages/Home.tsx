import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, CalendarDays, ClipboardCheck, PhoneCall, ShieldAlert, Sparkles, Activity } from 'lucide-react';

export const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Navigation */}
      <nav className="w-full py-4 px-6 sm:px-12 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div className="flex items-center space-x-3">
          <HeartPulse className="text-brand h-8 w-8 animate-pulse" />
          <span className="text-3xl font-extrabold bg-gradient-to-r from-brand to-primary text-transparent bg-clip-text">
            Click2Cure
          </span>
          <span className="hidden lg:inline-block text-[10px] bg-brand/10 text-brand px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
            Fast Track Healthcare
          </span>
        </div>
        <div className="flex items-center space-x-3 sm:space-x-4">
          <Link to="/about" className="text-sm font-semibold text-gray-600 hover:text-brand transition hidden md:block">
            About Us
          </Link>
          <Link to="/contact" className="text-sm font-semibold text-gray-600 hover:text-brand transition hidden md:block">
            Contact
          </Link>
          <Link to="/login">
            <button className="border border-brand/20 text-brand hover:bg-brand/5 font-semibold text-sm px-5 py-2.5 rounded-full transition-all duration-300">
              Log In
            </button>
          </Link>
          <Link to="/signup">
            <button className="bg-brand text-white hover:bg-brand-hover shadow-md hover:shadow-lg font-semibold text-sm px-6 py-2.5 rounded-full transition-all duration-300">
              Register
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative py-20 px-6 sm:px-12 max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12 flex-1">
        <div className="max-w-2xl space-y-6 text-left">
          <div className="inline-flex items-center space-x-2 bg-purple-50 text-brand px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Sparkles size={14} className="animate-spin" />
            <span>Modern Doctor Appointment CMS</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight">
            Book Verified{' '}
            <span className="bg-gradient-to-r from-brand to-primary text-transparent bg-clip-text">
              Doctors & Sessions
            </span>{' '}
            Instantly
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Click2Cure is your all-in-one digital healthcare platform connecting patients with specialized medical practitioners. Browse upcoming doctor sessions, check real-time availability, and book slots in under a minute.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link to="/signup">
              <button className="bg-brand text-white hover:bg-brand-hover text-lg font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 w-full sm:w-auto">
                Get Started Now
              </button>
            </Link>
            <Link to="/login">
              <button className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-lg font-bold px-8 py-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 w-full sm:w-auto flex items-center justify-center space-x-2">
                <span>Access Portal</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Hero Image Side */}
        <div className="relative w-full max-w-md lg:max-w-lg aspect-square bg-gradient-to-tr from-brand/20 to-primary/20 rounded-3xl p-8 overflow-hidden shadow-2xl flex items-center justify-center">
          <div className="absolute inset-0 bg-white/40 backdrop-blur-3xl rounded-3xl"></div>
          <div className="relative z-10 text-center space-y-6">
            <div className="bg-brand text-white p-4 rounded-2xl inline-block shadow-lg">
              <Activity size={48} className="animate-bounce" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">24/7 Digital Care</h3>
            <p className="text-sm text-gray-500">
              Easily coordinate doctor schedules, manage patient registries, and access digital consultation receipts.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4">
              <div className="bg-white p-3 rounded-xl shadow-md">
                <span className="block text-xl font-bold text-brand">50+</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase">Specialties</span>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-md">
                <span className="block text-xl font-bold text-brand">10k+</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase">Bookings</span>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-md">
                <span className="block text-xl font-bold text-brand">99.8%</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase">Satisfaction</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Services Grid */}
      <section className="bg-white py-16 px-6 sm:px-12 border-t border-gray-100">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">Our Services</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Connecting doctors, clinic administrators, and patients through a centralized clinical session booking panel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:border-brand/35 transition-all duration-300 text-left space-y-4">
              <div className="bg-brand/10 p-3 rounded-xl text-brand inline-block">
                <CalendarDays size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Doctor Scheduling</h3>
              <p className="text-sm text-gray-600">
                Admins create, manage, and scale weekly clinic session blocks specifying the date, time, and patient capacities.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:border-brand/35 transition-all duration-300 text-left space-y-4">
              <div className="bg-brand/10 p-3 rounded-xl text-brand inline-block">
                <ClipboardCheck size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Secure Appointments</h3>
              <p className="text-sm text-gray-600">
                Patients book slots dynamically. Real-time slot availability computations ensure no overlapping schedules or double bookings.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:border-brand/35 transition-all duration-300 text-left space-y-4">
              <div className="bg-brand/10 p-3 rounded-xl text-brand inline-block">
                <PhoneCall size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Dynamic Patient Hub</h3>
              <p className="text-sm text-gray-600">
                Doctors view active appointment schedules, examine patient details, and manage clinical loads efficiently.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-auto py-12 px-6 sm:px-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <HeartPulse className="text-brand h-6 w-6" />
            <span className="text-xl font-bold bg-gradient-to-r from-brand to-primary text-transparent bg-clip-text">
              Click2Cure
            </span>
          </div>
          <div className="flex space-x-6 text-sm text-gray-400 font-medium">
            <Link to="/about" className="hover:text-white transition">About Us</Link>
            <Link to="/contact" className="hover:text-white transition">Contact</Link>
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
          </div>
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Click2Cure. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
