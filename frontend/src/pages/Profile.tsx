import { useAuth } from '../hooks/useAuth';
export default function Profile() {
 const {user}=useAuth();
 return <div className="max-w-3xl mx-auto px-4 py-12"><div className="bg-white border rounded-2xl p-8"><h1 className="text-3xl font-bold">Profile</h1><dl className="mt-6 grid sm:grid-cols-2 gap-6"><div><dt className="text-sm text-slate-500">Name</dt><dd className="mt-1 font-semibold">{user?.name}</dd></div><div><dt className="text-sm text-slate-500">Email</dt><dd className="mt-1 font-semibold">{user?.email}</dd></div><div><dt className="text-sm text-slate-500">Role</dt><dd className="mt-1 font-semibold">{user?.role}</dd></div></dl></div></div>;
}
