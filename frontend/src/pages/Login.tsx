import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState('');
  const submit=async(e:FormEvent)=>{e.preventDefault();setError('');try{await login(email,password);navigate('/dashboard')}catch(err:unknown){setError(err instanceof Error?err.message:'Login failed.')}};
  return <div className="max-w-md mx-auto px-4 py-16"><div className="bg-white rounded-2xl border shadow-sm p-8"><h1 className="text-3xl font-bold">Welcome back</h1><p className="mt-2 text-slate-500">Sign in to manage your bookings.</p>{error&&<p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-sm font-medium">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3"/></label><label className="block text-sm font-medium">Password<input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3"/></label><button className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white">Sign In</button></form><p className="mt-5 text-center text-sm text-slate-500">No account? <Link className="text-blue-600 font-semibold" to="/register">Register</Link></p></div></div>;
}
