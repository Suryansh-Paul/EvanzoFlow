import { Outlet } from 'react-router-dom';
import Atmosphere from '../components/particles/Atmosphere';

export default function AuthLayout() {
  return (
    <div className="relative min-h-screen">
      <Atmosphere intensity="auth" glow="strong" />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-12">
        <Outlet />
        <p className="mt-10 text-xs text-fg-3">© 2026 EVANZOFLOW</p>
      </div>
    </div>
  );
}
