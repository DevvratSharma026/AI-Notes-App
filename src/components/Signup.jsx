import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiArrowLeft,
  FiAlertCircle,
  FiCheckCircle,
  FiLoader,
  FiCommand,
  FiShield
} from 'react-icons/fi';

const Signup = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [signupInfo, setSignupInfo] = useState({});
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/auth/sendOTP`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        setSignupInfo({ firstName, lastName, email, password, confirmPassword });
        setSuccess(`Verification code sent to ${email}`);
      } else {
        setError(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleValidateOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...signupInfo, otp })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Account created! Redirecting to sign in...');
        setTimeout(() => {
          navigate('/login');
        }, 1500);
      } else {
        setError(data.message || 'Signup failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditDetails = () => {
    setOtpSent(false);
    setOtp('');
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full flex items-center justify-center px-4 sm:px-6 py-10 saas-fade-in">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <Link
            to="/"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 mb-4 hover:bg-indigo-500/20 transition-colors"
          >
            <FiCommand className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            {otpSent ? 'Verify your email' : 'Create your account'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5">
            {otpSent
              ? 'Enter the one-time verification code sent to your inbox'
              : 'Start organizing your notes and code snippets in seconds'}
          </p>
        </div>

        {/* Main Auth Card */}
        <form
          onSubmit={otpSent ? handleValidateOtp : handleSendOtp}
          className="saas-card rounded-2xl p-6 sm:p-8 space-y-5"
        >
          {/* Subtle 2-Step Progress Indicator */}
          <div className="flex items-center gap-2 pb-1">
            <div className="h-1 flex-1 rounded-full bg-indigo-500" />
            <div
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                otpSent ? 'bg-indigo-500' : 'bg-zinc-800'
              }`}
            />
          </div>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-sm flex items-start gap-2.5 saas-fade-in"
            >
              <FiAlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Success Alert */}
          {success && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-sm flex items-start gap-2.5 saas-fade-in"
            >
              <FiCheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {!otpSent ? (
            <>
              {/* First & Last Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-first-name"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    First Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <FiUser className="w-4 h-4 text-zinc-500" />
                    </div>
                    <input
                      id="signup-first-name"
                      type="text"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="John"
                      required
                      disabled={loading}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-zinc-950/75 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-last-name"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Last Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <FiUser className="w-4 h-4 text-zinc-500" />
                    </div>
                    <input
                      id="signup-last-name"
                      type="text"
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Doe"
                      required
                      disabled={loading}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-zinc-950/75 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FiMail className="w-4 h-4 text-zinc-500" />
                  </div>
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    disabled={loading}
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-950/75 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FiLock className="w-4 h-4 text-zinc-500" />
                  </div>
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    disabled={loading}
                    className="w-full pl-10 pr-10 py-2.5 bg-zinc-950/75 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FiLock className="w-4 h-4 text-zinc-500" />
                  </div>
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    disabled={loading}
                    className="w-full pl-10 pr-10 py-2.5 bg-zinc-950/75 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Step 2: OTP Verification Input */
            <div className="space-y-4 saas-fade-in">
              <div className="flex items-center justify-between text-xs text-zinc-400 bg-zinc-950/60 border border-zinc-800/80 rounded-xl px-3.5 py-2.5">
                <span className="truncate pr-2">
                  Sent to <strong className="font-medium text-zinc-200">{email}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleEditDetails}
                  disabled={loading}
                  className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <FiArrowLeft className="w-3 h-3" />
                  <span>Change</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-otp"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  One-Time Verification Code
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FiShield className="w-4 h-4 text-zinc-500" />
                  </div>
                  <input
                    id="signup-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit code"
                    required
                    autoFocus
                    disabled={loading}
                    style={{ fontFamily: 'var(--font-mono)' }}
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-950/75 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-base tracking-widest text-zinc-100 placeholder-zinc-500 placeholder:tracking-normal placeholder:text-sm focus:outline-none transition-all disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit CTA */}
          <div className="pt-1">
            <button
              type="submit"
              disabled={loading}
              className="group w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium text-white bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 active:translate-y-[1px] shadow-[0_1px_2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] hover:shadow-[0_4px_16px_rgba(99,102,241,0.35),inset_0_1px_0_rgba(255,255,255,0.28)] ring-1 ring-inset ring-indigo-400/30 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? (
                <>
                  <FiLoader className="w-4 h-4 animate-spin" />
                  <span>{otpSent ? 'Verifying code...' : 'Sending code...'}</span>
                </>
              ) : (
                <>
                  <span>{otpSent ? 'Verify & Create Account' : 'Continue'}</span>
                  <FiArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer Switch Link */}
        <p className="mt-6 text-center text-sm text-zinc-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;