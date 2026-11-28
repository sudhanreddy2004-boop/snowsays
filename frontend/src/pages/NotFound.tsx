import { Link } from 'react-router-dom';
export default function NotFound() {
 return <div className="max-w-xl mx-auto px-4 py-24 text-center"><p className="text-blue-600 font-bold">404</p><h1 className="mt-3 text-4xl font-bold">Page not found</h1><Link to="/" className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white">Go home</Link></div>;
}
