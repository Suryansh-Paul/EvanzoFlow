import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Atmosphere from '../components/particles/Atmosphere';
import Logo from '../components/brand/Logo';
import Button from '../components/common/Button';
import { BasicsFields, EducationFields, LinkFields, formFromProfile, payloadFromForm } from '../components/profile/ProfileFields';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { profileService } from '../services/profileService';
import { parseApiError } from '../utils/errors';

function Block({ title, children }) {
  return (
    <section className="glass rounded-2xl p-6 sm:p-7">
      <h2 className="mb-5 text-[15px] font-medium text-fg">{title}</h2>
      {children}
    </section>
  );
}

export default function OnboardingPage() {
  const { profile, setProfile, reloadProfile, isEmployer, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const reduce = useReducedMotion();
  const [form, setForm] = useState(() => formFromProfile(profile));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (profile.onboarded && !done) return <Navigate to="/dashboard" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (isEmployer) {
      if (!form.recruiterTitle.trim()) next.recruiterTitle = 'Add your recruiter title.';
    } else {
      if (!form.highestEducation.trim()) next.highestEducation = 'Add your highest education.';
      if (!form.collegeName.trim()) next.collegeName = 'Add your college.';
    }
    setErrors(next);
    setError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await profileService.completeOnboarding(payloadFromForm(form, isEmployer));
      let fresh;
      try { fresh = await reloadProfile(); } catch { fresh = profile; }
      // Guard against a stale flag so the user is never bounced back here.
      setProfile({ ...fresh, onboarded: true });
      setDone(true);
      toast.success('Your profile is set up.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const parsed = parseApiError(err);
      setErrors(parsed.fieldErrors);
      setError(parsed.message);
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      <Atmosphere intensity="auth" glow="strong" />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-8">
        <div className="flex items-center justify-between">
          <Logo />
          <button type="button" onClick={logout} className="text-sm text-fg-3 transition-colors hover:text-fg">Sign out</button>
        </div>

        <motion.form
          onSubmit={submit}
          noValidate
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="my-auto space-y-6 py-12"
        >
          <header className="mb-2">
            <p className="eyebrow mb-3">{isEmployer ? 'Employer setup' : 'Candidate setup'}</p>
            <h1 className="display text-[38px] text-fg sm:text-[44px]">Let’s set up <span className="serif-accent">your profile</span></h1>
            <p className="mt-4 text-[15px] leading-7 text-fg-2">{isEmployer ? 'A few details so candidates know who they’re hearing from.' : 'This powers one-click applications. You can change it any time.'}</p>
          </header>

          <Block title="About you"><BasicsFields form={form} set={set} errors={errors} employer={isEmployer} /></Block>
          {!isEmployer && <Block title="Education"><EducationFields form={form} set={set} errors={errors} /></Block>}
          {!isEmployer && <Block title="Links"><LinkFields form={form} set={set} errors={errors} /></Block>}

          {error && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{error}</p>}
          <div className="flex justify-end"><Button type="submit" variant="primary" size="lg" loading={busy}>Finish setup</Button></div>
        </motion.form>
      </div>
    </div>
  );
}
