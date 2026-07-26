import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../store/AuthContext.js';
import { HeartPulse, Mail, Lock, ShieldAlert, Check } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFields = z.infer<typeof loginSchema>;

type UserRole = 'superadmin' | 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'labtech' | 'patient';

type LoginResult = {
  role?: UserRole;
};

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getRedirectPath = (result: LoginResult) => {
    const userRole = result.role;
    if (userRole === 'superadmin' || userRole === 'admin') return '/admin';
    if (userRole === 'doctor') return '/doctor';
    if (userRole === 'nurse') return '/nurse';
    if (userRole === 'receptionist') return '/receptionist';
    if (userRole === 'pharmacist') return '/pharmacist';
    if (userRole === 'labtech') return '/labtech';
    if (userRole === 'patient') return '/patient';
    return '/';
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFields) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const user = await login(data.email, data.password);
      navigate(getRedirectPath(user), { replace: true });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-gray-50 font-sans">
      {/* Left side: Login form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-6 sm:px-12 lg:px-20 xl:px-24 bg-white z-10">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="flex items-center space-x-2 mb-8">
            <HeartPulse className="text-brand h-8 w-8" />
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-brand to-primary text-transparent bg-clip-text">
              Click2Cure
            </Link>
          </div>

          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Welcome Back!</h2>
          <p className="mt-2 text-sm text-gray-500">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-brand hover:text-brand-hover">
              Sign up here
            </Link>
          </p>

          <div className="mt-8">
            {errorMsg && (
              <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start space-x-3 text-red-600 text-sm">
                <ShieldAlert className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    {...register('email')}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border ${
                      errors.email ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                    } text-sm focus:outline-none transition`}
                    placeholder="name@example.com"
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-500 font-medium">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <Lock size={18} />
                  </span>
                  <input
                    type="password"
                    {...register('password')}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border ${
                      errors.password ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                    } text-sm focus:outline-none transition`}
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500 font-medium">{errors.password.message}</p>}
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? 'Logging in...' : 'Sign In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Right side: Branding showcase */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-tr from-brand to-primary items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        {/* Animated grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px]"></div>

        <div className="relative z-10 text-white max-w-md space-y-6 text-left">
          <h3 className="text-4xl font-extrabold leading-tight">Fast Track Clinic Booking Panel</h3>
          <p className="text-lg text-white/80 leading-relaxed">
            Manage your consults, download records, and interact with practitioners inside a unified web platform.
          </p>

          <div className="space-y-3 pt-6 border-t border-white/10">
            {[
              'Interactive Doctor Schedules',
              'Real-Time Booking Slots',
              'Integrated Settings Panel',
            ].map((feature, i) => (
              <div key={i} className="flex items-center space-x-3 text-sm font-semibold">
                <span className="bg-white/20 p-1 rounded-full"><Check size={14} /></span>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
