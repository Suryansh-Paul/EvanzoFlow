import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, UserRound } from 'lucide-react';
import AuthCard from '../components/auth/AuthCard';
import Button from '../components/common/Button';
import { Input } from '../components/common/Field';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../routes/guards';

const ROLE_OPTIONS = [
  { value: 'CANDIDATE', label: 'Candidate', hint: 'Find roles and track applications', icon: UserRound },
  { value: 'EMPLOYER', label: 'Employer', hint: 'Post jobs and manage hiring', icon: Briefcase },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: params.get('role') === 'EMPLOYER' ? 'EMPLOYER' : 'CANDIDATE' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!form.name.trim()) next.name = 'Tell us your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 6) next.password = 'Use at least 6 characters.';
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const profile = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
      navigate(homeFor(profile), { replace: true });
    } catch (err) {
      const parsed = err.parsed;
      // Backend answers 400 with a plain-text reason such as "Email is already in use".
      if (parsed?.message && /email/i.test(parsed.message)) setErrors({ email: parsed.message });
      else setFormError(parsed?.message || 'We couldn’t create your account. Please try again.');
      setBusy(false);
    }
  };

  return (
    <AuthCard
      heading="Create your account"
      footer={<>Already have an account? <Link to="/login" className="font-medium text-white hover:underline">Sign in</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {formError && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{formError}</p>}

        <fieldset>
          <legend className="mb-1.5 block text-[13px] font-medium text-fg-2">I am a</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map(({ value, label, hint, icon: Icon }) => {
              const active = form.role === value;
              return (
                <label
                  key={value}
                  className={`cursor-pointer rounded-lg border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-white/50 ${active ? 'border-white/40 bg-white/[0.06]' : 'border-line-3 bg-surface-2 hover:border-white/20'}`}
                >
                  <input type="radio" name="role" value={value} checked={active} onChange={set('role')} className="sr-only" />
                  <Icon size={16} className={active ? 'text-white' : 'text-fg-3'} />
                  <span className="mt-2 block text-sm font-medium text-fg">{label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-fg-3">{hint}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <Input label="Full name" autoComplete="name" placeholder="Alex Morgan" value={form.name} onChange={set('name')} error={errors.name} />
        <Input label="Email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={set('email')} error={errors.email} />
        <Input label="Password" type="password" autoComplete="new-password" placeholder="At least 6 characters" value={form.password} onChange={set('password')} error={errors.password} />
        <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">{busy ? 'Creating account…' : 'Create account'}</Button>
      </form>
    </AuthCard>
  );
}
