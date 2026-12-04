import { Outlet } from 'react-router-dom';
import NavBar from './NavBar.jsx';

/** Wraps every authenticated screen with the shared role-aware NavBar (FE-BR4). */
export default function ProtectedLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
