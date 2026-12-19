import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../common/Button';
import ApplyModal from './ApplyModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

// Logged out -> toast + /login. Candidate -> apply modal. Employers don't see it.
export default function ApplyButton({ job, size = 'sm', variant = 'primary', className = '', label = 'Apply', onApplied, disabled }) {
  const { isAuthenticated, isCandidate, isEmployer } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  if (isEmployer) return null;

  const click = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Sign in to apply for this role');
      navigate('/login', { state: { from: `/jobs/${job.id}` } });
      return;
    }
    if (isCandidate) setOpen(true);
  };

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={click} disabled={disabled} data-apply>{label}</Button>
      {isCandidate && <ApplyModal open={open} onClose={() => setOpen(false)} job={job} companyName={job.companyName} onApplied={onApplied} />}
    </>
  );
}
