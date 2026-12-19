import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import Avatar from '../common/Avatar';
import Button from '../common/Button';
import { profileService } from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils/errors';
import { formatMediaUrl, withCacheBust } from '../../utils/media';

const MAX_BYTES = 5 * 1024 * 1024;

// POST /api/profile/me/picture (multipart field "file"). The API has no endpoint to remove a photo.
export default function PhotoUploader({ size = 88 }) {
  const { profile, setProfile } = useAuth();
  const toast = useToast();
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [uploadedUrl, setUploadedUrl] = useState(null);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) return setError('Choose an image file (JPG, PNG or WebP).');
    if (f.size > MAX_BYTES) return setError('That image is larger than 5 MB. Try a smaller one.');
    setError(null);
    setFile(f);
  };

  const upload = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await profileService.uploadPicture(file);
      let fresh = res && typeof res === 'object' ? res : {};
      let raw = typeof res === 'string' ? res : fresh.profileImageUrl ?? fresh.url ?? fresh.imageUrl;
      if (!raw) {
        // Endpoint returned neither: read the stored URL back from the profile.
        fresh = await profileService.me();
        raw = fresh.profileImageUrl;
      }
      const url = withCacheBust(formatMediaUrl(raw, 'profile-photos'));
      setUploadedUrl(url); // local state: Avatar shows it right away
      setProfile({ ...profile, ...(fresh.id ? { ...fresh, skills: fresh.skills ?? profile.skills } : {}), profileImageUrl: url }); // global state: Navbar + Profile page
      setFile(null);
      setPreview(null);
      toast.success('Profile photo updated.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Avatar name={profile?.name} src={preview || uploadedUrl || profile?.profileImageUrl} size={size} />
      <div>
        <input ref={input} type="file" accept="image/*" className="sr-only" onChange={pick} aria-label="Choose profile photo" tabIndex={-1} />
        {file ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" loading={busy} onClick={upload}>Upload photo</Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => { setFile(null); setPreview(null); }}>Cancel</Button>
          </div>
        ) : (
          <Button size="sm" icon={Camera} onClick={() => input.current?.click()}>{profile?.profileImageUrl ? 'Change photo' : 'Upload photo'}</Button>
        )}
        <p className="mt-2 text-xs text-fg-3">JPG, PNG or WebP, up to 5 MB.</p>
        {error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
      </div>
    </div>
  );
}
