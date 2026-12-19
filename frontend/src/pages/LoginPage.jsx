import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthCard from '../components/auth/AuthCard';
import Button from '../components/common/Button';
import { Input } from '../components/common/Field';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../routes/guards';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Enter your password.';
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const profile = await login({ email: form.email.trim(), password: form.password });
      const from = location.state?.from;
      navigate(profile.onboarded && from ? from : homeFor(profile), { replace: true });
    } catch (err) {
      const parsed = err.parsed;
      // Spring answers bad credentials with a generic error, so any server rejection reads as "wrong credentials".
      setFormError(parsed?.network ? parsed.message : 'That email and password combination didn’t work. Please try again.');
      setBusy(false);
    }
  };

  return (
    <AuthCard
      heading="Sign in to your workspace"
      footer={<>New to EVANZOFLOW? <Link to="/register" className="font-medium text-white underline-offset-4 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {formError && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{formError}</p>}
        <Input label="Email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={set('email')} error={errors.email} autoFocus />
        <Input label="Password" type="password" autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={set('password')} error={errors.password} />
        <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">{busy ? 'Signing in…' : 'Sign in'}</Button>
      </form>
    </AuthCard>
  );
}
