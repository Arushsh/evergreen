import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Lock, Mail, Loader2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const data = await login(email, password);
      if (data.user.role === 'admin') navigate('/admin');
      else navigate('/engineer');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left side: Illustration or Image */}
      <div className="hidden md:flex md:w-1/2 bg-evergreen-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-evergreen-800 rounded-full -mr-20 -mt-20 blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-evergreen-700 rounded-full -ml-20 -mb-20 blur-3xl opacity-30"></div>
        
        <div className="z-10 text-center">
          <Leaf className="h-24 w-24 text-evergreen-400 mx-auto mb-6" />
          <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight">Evergreen Computers</h1>
          <p className="text-evergreen-200 text-xl max-w-md mx-auto">
            India's No. 1 Affordable Support System for AMC and Repair Management.
          </p>
        </div>
      </div>

      {/* Right side: Login form */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-12 lg:p-24 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="text-center md:hidden mb-10">
            <Leaf className="h-12 w-12 text-evergreen-600 mx-auto mb-2" />
            <h2 className="text-2xl font-bold text-evergreen-900">Evergreen EMS</h2>
          </div>

          <div className="bg-white p-8 md:p-10 rounded-2xl shadow-xl shadow-slate-200 border border-slate-100">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back!</h2>
              <p className="text-slate-500">Please enter your details to login</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-600"></div>
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 block">Email or Employee ID</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-evergreen-500 focus:border-evergreen-500 outline-none transition-all"
                    placeholder="name@evergreen.com or EVG-XXXX-XXX"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="password"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-evergreen-500 focus:border-evergreen-500 outline-none transition-all"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded text-evergreen-600 focus:ring-evergreen-500" />
                  <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">Remember me</span>
                </label>
                <a href="#" className="text-sm font-semibold text-evergreen-600 hover:text-evergreen-700">Forgot Password?</a>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-evergreen-600 hover:bg-evergreen-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-evergreen-100 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
              New here? <Link to="/register" className="text-evergreen-600 font-bold hover:underline">Create Account</Link>
            </div>

            <div className="mt-6 text-center text-xs text-slate-400">
              © 2026 Evergreen Computers. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
