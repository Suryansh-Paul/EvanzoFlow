import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import PhotoUploader from '../components/profile/PhotoUploader';
import SkillPicker from '../components/profile/SkillPicker';
import { BasicsFields, EducationFields, LinkFields, formFromProfile, payloadFromForm } from '../components/profile/ProfileFields';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { profileService } from '../services/profileService';
import { parseApiError } from '../utils/errors';

function Section({ title, description, children }) {
  return (
    <section className="surface grid gap-6 p-8 md:grid-cols-[220px_1fr] md:gap-10">
      <div>
        <h2 className="text-[15px] font-medium text-fg">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-fg-3">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default function EditProfilePage() {
  const { profile, setProfile, isEmployer } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(() => formFromProfile(profile));
  const [skillIds, setSkillIds] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const body = payloadFromForm(form, isEmployer);
      if (skillIds.length) body.skillIds = skillIds;
      const updated = await profileService.update(body);
      setProfile({ ...updated, onboarded: updated.onboarded || profile.onboarded });
      toast.success('Profile saved.');
      navigate('/profile');
    } catch (err) {
      const parsed = parseApiError(err);
      setErrors(parsed.fieldErrors);
      setError(parsed.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} noValidate>
      <PageHeader eyebrow="Account" title="Edit profile" description="Update how you appear across EVANZOFLOW." />
      <div className="space-y-6">
        <Section title="Profile photo" description="Shown in the navigation bar and on your profile."><PhotoUploader /></Section>
        <Section title="About you" description="Headline, bio and contact details."><BasicsFields form={form} set={set} errors={errors} employer={isEmployer} /></Section>
        {!isEmployer && <Section title="Education" description="Used to pre-fill your applications."><EducationFields form={form} set={set} errors={errors} /></Section>}
        {!isEmployer && <Section title="Links" description="Resume and public profiles."><LinkFields form={form} set={set} errors={errors} /></Section>}
        {!isEmployer && <Section title="Skills" description="Select everything that applies."><SkillPicker value={skillIds} onChange={setSkillIds} initialNames={profile.skills} /></Section>}
      </div>
      {error && <p role="alert" className="mt-6 rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{error}</p>}
      <div className="mt-8 flex justify-end gap-3">
        <Button variant="ghost" onClick={() => navigate('/profile')} disabled={busy}>Cancel</Button>
        <Button type="submit" variant="primary" loading={busy}>Save changes</Button>
      </div>
    </form>
  );
}
