import { useState } from 'react';
import Button from '../common/Button';
import JobGapDrawer from './JobGapDrawer';
import { useAuth } from '../../context/AuthContext';

export default function CheckMatchButton({ job, size = 'sm', className = '' }) {
  const { isCandidate } = useAuth();
  const [open, setOpen] = useState(false);
  if (!isCandidate) return null;
  return (
    <>
      <Button size={size} variant="secondary" className={`border-white/20 ${className}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}>Check Match</Button>
      <JobGapDrawer open={open} onClose={() => setOpen(false)} job={job} />
    </>
  );
}
