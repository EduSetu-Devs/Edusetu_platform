import React, { useState, useEffect } from 'react';
import AuthSplitLayout from '../components/AuthSplitLayout';
import { useAuth } from '../context/AuthContext';
import GoogleAuthButton from '../components/ui/GoogleAuthButton';
import {
  GraduationCap,
  BookOpen,
  HeartHandshake,
  ArrowRight,
  ArrowLeft,
  User,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

const roleOptions = [
  {
    id: 'student',
    title: 'Student',
    tag: 'Learner Portal',
    icon: GraduationCap,
    color: 'blue',
    borderHover: 'hover:border-blue-500 hover:shadow-blue-500/10',
    bgBadge: 'bg-blue-50 text-blue-700 border-blue-200',
    iconBg: 'bg-blue-100 text-blue-700',
    description: 'Access your class schedules, daily homework, exam marks, and academic notices.'
  },
  {
    id: 'teacher',
    title: 'Teacher / Faculty',
    tag: 'Faculty Portal',
    icon: BookOpen,
    color: 'indigo',
    borderHover: 'hover:border-indigo-500 hover:shadow-indigo-500/10',
    bgBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBg: 'bg-indigo-100 text-indigo-700',
    description: 'Manage assigned class rosters, attendance registers, assignments, and parent communication.'
  },
  {
    id: 'parent',
    title: 'Parent / Guardian',
    tag: 'Parent Portal',
    icon: HeartHandshake,
    color: 'emerald',
    borderHover: 'hover:border-emerald-500 hover:shadow-emerald-500/10',
    bgBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    description: "Monitor your ward's attendance, report cards, homework, and chat directly with teachers."
  }
];

const RegisterPage = ({ onNavigateToLogin, onRegisterSuccess }) => {
  const { sendOtp, verifyOtp, loginWithGoogle, authError, setAuthError } = useAuth();

  // Step state: 'role-select' | 'form' | 'otp'
  const [step, setStep] = useState('role-select');
  const [selectedRole, setSelectedRole] = useState('student');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    acceptedTerms: false
  });

  const [otpCode, setOtpCode] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [localErrors, setLocalErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const handleGoogleRegister = async () => {
    setIsGoogleSubmitting(true);
    const result = await loginWithGoogle(selectedRole || 'student');
    if (result.redirected) {
      return;
    }
    setIsGoogleSubmitting(false);
    if (result.success && onRegisterSuccess) {
      onRegisterSuccess(result.user);
    }
  };

  // Handle Role Selection
  const handleSelectRole = (roleId) => {
    setSelectedRole(roleId);
    setStep('form');
    if (authError) setAuthError(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (localErrors[name]) {
      setLocalErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (authError) setAuthError(null);
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!['student', 'teacher', 'parent'].includes(selectedRole)) {
      errors.role = 'Please select a valid registration role';
    }

    if (!formData.acceptedTerms) {
      errors.acceptedTerms = 'You must accept the Terms of Service and Privacy Policy';
    }

    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const result = await sendOtp({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: selectedRole,
      phone: formData.phone.trim(),
      acceptedTerms: true,
      acceptedPrivacy: true
    });
    setIsSubmitting(false);

    if (result.success) {
      const generatedOtp = result.data?.data?.devOtp || result.data?.devOtp;
      if (generatedOtp) {
        setDevOtp(generatedOtp);
        setOtpCode(generatedOtp);
      }
      setSuccessMessage(`Verification OTP generated for ${formData.email}!`);
      setStep('otp');
      setResendCooldown(60);
    }
  };

  // Countdown for OTP resend cooldown.
  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const id = setInterval(() => setResendCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(id);
  }, [resendCooldown]);

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setLocalErrors({ otp: 'Please enter a valid 6-digit OTP code' });
      return;
    }

    setIsSubmitting(true);
    const result = await verifyOtp({
      email: formData.email.trim(),
      otp: otpCode.trim()
    });
    setIsSubmitting(false);

    if (result.success) {
      if (onRegisterSuccess) onRegisterSuccess(result.user);
    }
  };

  const handleResendOtp = async () => {
    setIsSubmitting(true);
    const result = await sendOtp({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: selectedRole,
      phone: formData.phone.trim(),
      acceptedTerms: true,
      acceptedPrivacy: true
    });
    setIsSubmitting(false);
    if (result.success) {
      const generatedOtp = result.data?.data?.devOtp || result.data?.devOtp;
      if (generatedOtp) {
        setDevOtp(generatedOtp);
        setOtpCode(generatedOtp);
      }
      setSuccessMessage(`A new verification OTP has been generated for ${formData.email}.`);
      setResendCooldown(60);
    }
  };

  const currentRoleMeta = roleOptions.find((r) => r.id === selectedRole) || roleOptions[0];

  return (
    <AuthSplitLayout title="Create your EduSetu account" subtitle="Pick your role, verify your email, and join your school workspace in minutes.">

      {/* STEP 1: ROLE SELECTION SCREEN */}
      {step === 'role-select' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          
          {/* Header */}
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Which type of account do you want to create?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Select your role below to personalize your EduSetu experience with the appropriate tools and access permissions.
            </p>
          </div>

          {/* Role Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {roleOptions.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectRole(opt.id)}
                  className={`group p-5 rounded-3xl border border-slate-200/90 bg-slate-50/50 hover:bg-white text-left transition-all duration-200 shadow-2xs hover:shadow-lg ${opt.borderHover} flex flex-col justify-between space-y-4 focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                >
                  <div className="flex items-start justify-between w-full">
                    <div className={`w-12 h-12 rounded-2xl ${opt.iconBg} flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${opt.bgBadge}`}>
                      {opt.tag}
                    </span>
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors flex items-center justify-between">
                      <span>{opt.title}</span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer Sign In switch */}
          <div className="pt-4 text-center text-xs text-slate-500 border-t border-slate-100">
            <span>Already have an account? </span>
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="font-bold text-indigo-600 hover:text-indigo-700 underline"
            >
              Sign In to EduSetu
            </button>
          </div>

        </div>
      )}

      {/* STEP 2: REGISTRATION FORM FOR SELECTED ROLE */}
      {step === 'form' && (
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
          
          {/* Top Bar with Back Button & Role Badge */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <button
              type="button"
              onClick={() => {
                setStep('role-select');
                if (authError) setAuthError(null);
              }}
              className="text-xs font-bold text-slate-600 hover:text-indigo-600 flex items-center space-x-1.5 transition-colors group px-2.5 py-1.5 rounded-xl hover:bg-slate-100"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              <span>Change Role</span>
            </button>

            <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center space-x-1.5 ${currentRoleMeta.bgBadge}`}>
              <currentRoleMeta.icon className="w-3.5 h-3.5" />
              <span>{currentRoleMeta.title}</span>
            </span>
          </div>

          {/* Header */}
          <div className="text-center space-y-1.5">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Create {currentRoleMeta.title} Account
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Please enter your details to set up your account profile.
            </p>
          </div>

          {/* Server Auth Error Banner */}
          {authError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start space-x-2.5 text-xs text-rose-800 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Registration Error</p>
                <p className="text-rose-700">{authError}</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <GoogleAuthButton
              onClick={handleGoogleRegister}
              disabled={isSubmitting}
              isLoading={isGoogleSubmitting}
              label={`Continue with Google as ${currentRoleMeta.title}`}
            />

            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400 font-bold tracking-wider">Or register with email</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Aarav Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                    localErrors.name ? 'border-rose-400 focus:ring-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                />
              </div>
              {localErrors.name && (
                <p className="text-xs text-rose-600 font-medium pl-1">{localErrors.name}</p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  name="email"
                  placeholder="e.g. user@edusetu.org"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                    localErrors.email ? 'border-rose-400 focus:ring-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                />
              </div>
              {localErrors.email && (
                <p className="text-xs text-rose-600 font-medium pl-1">{localErrors.email}</p>
              )}
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Password (Min 8 Chars) *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                      localErrors.password ? 'border-rose-400 focus:ring-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {localErrors.password && (
                  <p className="text-xs text-rose-600 font-medium pl-1">{localErrors.password}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Confirm Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                      localErrors.confirmPassword ? 'border-rose-400 focus:ring-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  />
                </div>
                {localErrors.confirmPassword && (
                  <p className="text-xs text-rose-600 font-medium pl-1">{localErrors.confirmPassword}</p>
                )}
              </div>

            </div>

            {/* Phone (Optional) */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  name="phone"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Consent */}
            <label className="flex items-start gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
              <input
                type="checkbox"
                name="acceptedTerms"
                checked={formData.acceptedTerms}
                onChange={(e) => setFormData((prev) => ({ ...prev, acceptedTerms: e.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                I agree to the <a href="/terms" className="font-bold text-indigo-600 hover:underline">Terms of Service</a> and{' '}
                <a href="/privacy" className="font-bold text-indigo-600 hover:underline">Privacy Policy</a>, and I consent to EduSetu processing my data to provide the service. For students under 18, a parent or guardian must provide consent.
              </span>
            </label>
            {localErrors.acceptedTerms && (
              <p className="text-xs text-rose-600 font-medium pl-1">{localErrors.acceptedTerms}</p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering {currentRoleMeta.title}...</span>
                </>
              ) : (
                <>
                  <span>Create {currentRoleMeta.title} Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

          {/* Footer switch to Login */}
          <div className="pt-3 text-center text-xs text-slate-500 border-t border-slate-100">
            <span>Already registered? </span>
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="font-bold text-indigo-600 hover:text-indigo-700 underline"
            >
              Sign In
            </button>
          </div>

        </div>
      )}

      {/* STEP 3: EMAIL VERIFICATION OTP SCREEN */}
      {step === 'otp' && (
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">

          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <button
              type="button"
              onClick={() => {
                setStep('form');
                if (authError) setAuthError(null);
              }}
              className="text-xs font-bold text-slate-600 hover:text-indigo-600 flex items-center space-x-1.5 transition-colors group px-2.5 py-1.5 rounded-xl hover:bg-slate-100"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Form</span>
            </button>

            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center space-x-1">
              <Mail className="w-3.5 h-3.5" />
              <span>Email Verification</span>
            </span>
          </div>

          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto shadow-xs">
              <Mail className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Verify Your Email
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              We have sent a 6-digit One-Time Password (OTP) to <b className="text-slate-900">{formData.email}</b>. Please enter it below to complete your registration.
            </p>
          </div>

          {devOtp && (
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Your Verification Code:
                </span>
                <span className="text-base font-black font-mono text-indigo-700 bg-white px-3 py-1 rounded-xl border border-indigo-200 tracking-widest">
                  {devOtp}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOtpCode(devOtp);
                  if (localErrors.otp) setLocalErrors((prev) => ({ ...prev, otp: '' }));
                }}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5"
              >
                <span>Click to Auto-fill Code ({devOtp})</span>
              </button>
            </div>
          )}

          {successMessage && !devOtp && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start space-x-2.5 text-xs text-emerald-800 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">OTP Sent</p>
                <p className="text-emerald-700">{successMessage}</p>
              </div>
            </div>
          )}

          {authError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start space-x-2.5 text-xs text-rose-800 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Verification Error</p>
                <p className="text-rose-700">{authError}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-4">

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 text-center">Enter 6-Digit OTP Code</label>
              <div
                className="flex items-center justify-center gap-2 sm:gap-2.5"
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                  if (pasted) {
                    e.preventDefault();
                    setOtpCode(pasted);
                    if (localErrors.otp) setLocalErrors((prev) => ({ ...prev, otp: '' }));
                    if (authError) setAuthError(null);
                  }
                }}
              >
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <input
                    key={idx}
                    id={`otp-box-${idx}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`OTP digit ${idx + 1}`}
                    value={otpCode[idx] || ''}
                    onChange={(e) => {
                      const digit = e.target.value.replace(/\D/g, '').slice(-1);
                      const chars = otpCode.padEnd(6, ' ').split('');
                      chars[idx] = digit || ' ';
                      const next = chars.join('').replace(/\s+$/g, '').replace(/\s/g, '');
                      setOtpCode(next);
                      if (localErrors.otp) setLocalErrors((prev) => ({ ...prev, otp: '' }));
                      if (authError) setAuthError(null);
                      if (digit && idx < 5) {
                        document.getElementById(`otp-box-${idx + 1}`)?.focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !otpCode[idx] && idx > 0) {
                        document.getElementById(`otp-box-${idx - 1}`)?.focus();
                      }
                    }}
                    className={`w-11 h-12 sm:w-12 sm:h-13 text-center text-xl font-black tabular-nums bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                      localErrors.otp ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
              {localErrors.otp && (
                <p className="text-xs text-rose-600 font-medium text-center">{localErrors.otp}</p>
              )}
              <p className="text-[11px] text-slate-400 text-center pt-1">
                Code is valid for 10 minutes. Check server console if running in development mode.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || otpCode.length !== 6}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying & Registering...</span>
                </>
              ) : (
                <>
                  <span>Verify OTP & Complete Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

          <div className="pt-3 text-center text-xs space-y-2 border-t border-slate-100">
            <p className="text-slate-500">Didn't receive the OTP code?</p>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isSubmitting || resendCooldown > 0}
              aria-live="polite"
              className="font-bold text-indigo-600 hover:text-indigo-700 underline disabled:opacity-50 disabled:no-underline"
            >
              {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
            </button>
          </div>

        </div>
      )}


    </AuthSplitLayout>
  );
};

export default RegisterPage;
