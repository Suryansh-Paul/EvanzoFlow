import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Pencil, Phone, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Avatar from '../components/common/Avatar';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ProfileCompletion from '../components/profile/ProfileCompletion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { profileService } from '../services/profileService';
import { ensureUrl, hostname, titleCase } from '../utils/format';
import { formatMediaUrl } from '../utils/media';

export default function ProfilePage() {
  const { profile, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const deleteAccount = async () => {
    await profileService.deleteAccount();
    toast.success('Your account has been deleted.');
    logout();
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="Profile" actions={<Button variant="secondary" icon={Pencil} onClick={() => navigate('/profile/edit')}>Edit profile</Button>} />

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section className="surface p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <Avatar name={profile.name} src={profile.profileImageUrl} size={96} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="display text-[36px] text-fg">{profile.name}</h2>
                  <Badge tone="blue">{titleCase(profile.role)}</Badge>
                </div>
                <p className="mt-1.5 text-[15px] text-fg-2">{profile.recruiterTitle ? `${profile.recruiterTitle}${profile.headline ? ' · ' : ''}` : ''}{profile.headline || <span className="text-fg-3">No headline yet</span>}</p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-2">
                  <span className="flex items-center gap-2"><Mail size={14} className="text-fg-3" />{profile.email}</span>
                  {profile.phoneNumber && <span className="flex items-center gap-2"><Phone size={14} className="text-fg-3" />{profile.phoneNumber}</span>}
                  <span className="flex items-center gap-2"><MapPin size={14} className="text-fg-3" />{profile.location || <span className="text-fg-3">No location set</span>}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="surface p-8">
            <h3 className="eyebrow mb-4">About</h3>
            {profile.bio ? <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-fg-2">{profile.bio}</p> : <p className="text-sm text-fg-3">Add a short bio so people know who you are.</p>}
          </section>

          {profile.role === 'CANDIDATE' && (
            <>
              <section className="surface p-8">
                <h3 className="eyebrow mb-5">Academic snapshot</h3>
                <dl className="grid gap-6 sm:grid-cols-3">
                  {[['Education', profile.highestEducation], ['College', profile.collegeName], ['School', profile.schoolName], ['CGPA', profile.currentCgpa], ['Graduation', profile.graduationYear], ['10th / 12th', [profile.tenthPercentage, profile.twelfthPercentage].map((v) => (v != null && v !== '' ? `${v}%` : '—')).join(' / ')]].map(([k, v]) => (
                    <div key={k}><dt className="text-xs text-fg-3">{k}</dt><dd className="mt-1 text-sm text-fg">{v === null || v === undefined || v === '' ? '—' : v}</dd></div>
                  ))}
                </dl>
                {[['Resume', profile.resumeLink], ['GitHub', profile.githubUrl], ['LinkedIn', profile.linkedinUrl], ['Portfolio', profile.portfolioUrl]].some(([, v]) => v) && (
                  <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-sm">
                    {[['Resume', profile.resumeLink], ['GitHub', profile.githubUrl], ['LinkedIn', profile.linkedinUrl], ['Portfolio', profile.portfolioUrl]].filter(([, v]) => v).map(([k, v]) => (
                      <li key={k}><a href={k === 'Resume' ? formatMediaUrl(v, 'resumes') : ensureUrl(v)} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-white hover:underline">{k} · {hostname(v)}<ExternalLink size={12} /></a></li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="surface p-8">
                <h3 className="eyebrow mb-4">Skills</h3>
                {profile.skills?.length ? (
                  <ul className="flex flex-wrap gap-2">{profile.skills.map((s) => <li key={s}><Badge className="px-3 py-1 text-xs">{s}</Badge></li>)}</ul>
                ) : <p className="text-sm text-fg-3">No skills added yet.</p>}
              </section>
            </>
          )}
        </div>

        <aside className="space-y-8">
          <ProfileCompletion profile={profile} />
          {profile.role === 'EMPLOYER' && <Link to="/company" className="block"><Button className="w-full">My company</Button></Link>}
          <section className="rounded-lg border border-red-500/15 p-6">
            <h3 className="text-sm font-medium text-fg">Delete account</h3>
            <p className="mt-2 text-sm leading-relaxed text-fg-3">Permanently removes your account and the data connected to it. This can’t be undone.</p>
            <Button variant="danger" size="sm" icon={Trash2} className="mt-4" onClick={() => setConfirmDelete(true)}>Delete account</Button>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete your account?"
        description="Your profile, and everything tied to your account, will be permanently deleted. You’ll be signed out immediately. This can’t be undone."
        confirmLabel="Delete account"
        onConfirm={deleteAccount}
      />
    </>
  );
}
  