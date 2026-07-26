import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../store/AuthContext.js';
import { HeartPulse, ShieldAlert, Check, ChevronRight, ChevronLeft } from 'lucide-react';

const step1Schema = z.object({
  fname: z.string().min(1, 'First name is required'),
  lname: z.string().min(1, 'Last name is required'),
  address: z.string().min(1, 'Address is required'),
  nic: z.string().min(1, 'NIC/Identity card is required'),
  dob: z.string().min(1, 'Date of birth is required'),
});

const step2Schema = z.object({
  tele: z.string().regex(/^0[0-9]{9}$/, 'Mobile must be 10 digits starting with 0 (e.g. 0712345678)'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(3, 'Password must be at least 3 characters'),
  cpassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.cpassword, {
  message: 'Passwords do not match',
  path: ['cpassword'],
});

type Step1Fields = z.infer<typeof step1Schema>;
type Step2Fields = z.infer<typeof step2Schema>;
type CombinedFields = Step1Fields & Step2Fields;

export const Signup: React.FC = () => {
  const { registerPatient } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Keep state of step 1 data
  const [step1Data, setStep1Data] = useState<Step1Fields | null>(null);

  // Form hooks
  const {
    register: register1,
    handleSubmit: handleSubmit1,
    formState: { errors: errors1 },
  } = useForm<Step1Fields>({
    resolver: zodResolver(step1Schema),
    defaultValues: step1Data || {},
  });

  const {
    register: register2,
    handleSubmit: handleSubmit2,
    formState: { errors: errors2 },
  } = useForm<Step2Fields>({
    resolver: zodResolver(step2Schema),
  });

  const onStep1Submit = (data: Step1Fields) => {
    setStep1Data(data);
    setErrorMsg(null);
    setStep(2);
  };

  const onStep2Submit = async (data: Step2Fields) => {
    if (!step1Data) {
      setStep(1);
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    const payload: CombinedFields = {
      ...step1Data,
      ...data,
    };

    try {
      await registerPatient(payload);
      navigate('/');
    } catch (err: any) {
      setErrorMsg(err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-gray-50 font-sans">
      {/* Left Column: Form Wizard */}
      <div className="flex-1 flex flex-col justify-center py-12 px-6 sm:px-12 lg:px-20 xl:px-24 bg-white z-10">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center space-x-2 mb-8">
            <HeartPulse className="text-brand h-8 w-8" />
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-brand to-primary text-transparent bg-clip-text">
              Click2Cure
            </Link>
          </div>

          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Let's Get Started</h2>
          <p className="mt-2 text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand hover:text-brand-hover">
              Sign in here
            </Link>
          </p>

          {/* Stepper Status Indicators */}
          <div className="flex items-center justify-between my-8">
            <div className="flex items-center space-x-2">
              <span className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm ${
                step === 1 ? 'bg-brand text-white' : 'bg-green-100 text-green-700'
              }`}>
                {step > 1 ? <Check size={16} /> : '1'}
              </span>
              <span className="text-sm font-semibold text-gray-700">Personal Details</span>
            </div>
            <div className="flex-1 h-[2px] bg-gray-200 mx-4"></div>
            <div className="flex items-center space-x-2">
              <span className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm ${
                step === 2 ? 'bg-brand text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                2
              </span>
              <span className={`text-sm font-semibold ${step === 2 ? 'text-gray-700' : 'text-gray-400'}`}>Account details</span>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start space-x-3 text-red-600 text-sm">
              <ShieldAlert className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === 1 ? (
            /* Step 1 Form */
            <form onSubmit={handleSubmit1(onStep1Submit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    {...register1('fname')}
                    className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                      errors1.fname ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                    } text-sm focus:outline-none transition`}
                    placeholder="Chitrank"
                  />
                  {errors1.fname && <p className="mt-1 text-xs text-red-500 font-medium">{errors1.fname.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    {...register1('lname')}
                    className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                      errors1.lname ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                    } text-sm focus:outline-none transition`}
                    placeholder="Keni"
                  />
                  {errors1.lname && <p className="mt-1 text-xs text-red-500 font-medium">{errors1.lname.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  NIC / Identity card number
                </label>
                <input
                  type="text"
                  {...register1('nic')}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                    errors1.nic ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                  } text-sm focus:outline-none transition`}
                  placeholder="e.g. 123456789V"
                />
                {errors1.nic && <p className="mt-1 text-xs text-red-500 font-medium">{errors1.nic.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  {...register1('dob')}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                    errors1.dob ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                  } text-sm focus:outline-none transition`}
                />
                {errors1.dob && <p className="mt-1 text-xs text-red-500 font-medium">{errors1.dob.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Physical Address
                </label>
                <input
                  type="text"
                  {...register1('address')}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                    errors1.address ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                  } text-sm focus:outline-none transition`}
                  placeholder="Mumbai, India"
                />
                {errors1.address && <p className="mt-1 text-xs text-red-500 font-medium">{errors1.address.message}</p>}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <span>Continue</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </form>
          ) : (
            /* Step 2 Form */
            <form onSubmit={handleSubmit2(onStep2Submit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Mobile / Telephone
                </label>
                <input
                  type="tel"
                  {...register2('tele')}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                    errors2.tele ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                  } text-sm focus:outline-none transition`}
                  placeholder="e.g. 0712345678"
                />
                {errors2.tele && <p className="mt-1 text-xs text-red-500 font-medium">{errors2.tele.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  {...register2('email')}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                    errors2.email ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                  } text-sm focus:outline-none transition`}
                  placeholder="name@example.com"
                />
                {errors2.email && <p className="mt-1 text-xs text-red-500 font-medium">{errors2.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  {...register2('password')}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                    errors2.password ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                  } text-sm focus:outline-none transition`}
                  placeholder="••••••••"
                />
                {errors2.password && <p className="mt-1 text-xs text-red-500 font-medium">{errors2.password.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  {...register2('cpassword')}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border ${
                    errors2.cpassword ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-brand'
                  } text-sm focus:outline-none transition`}
                  placeholder="••••••••"
                />
                {errors2.cpassword && <p className="mt-1 text-xs text-red-500 font-medium">{errors2.cpassword.message}</p>}
              </div>

              <div className="pt-4 flex space-x-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold py-3.5 px-6 rounded-xl transition flex items-center justify-center space-x-1"
                >
                  <ChevronLeft size={18} />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-brand hover:bg-brand-hover text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Register'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Right Column: Sidebar design */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-tr from-brand to-primary items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px]"></div>

        <div className="relative z-10 text-white max-w-md space-y-6 text-left">
          <h3 className="text-4xl font-extrabold leading-tight">Patient Care Gateway</h3>
          <p className="text-lg text-white/80 leading-relaxed">
            Create an account to book consultations with certified specialists, view scheduled session lists, and manage medical visits.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
