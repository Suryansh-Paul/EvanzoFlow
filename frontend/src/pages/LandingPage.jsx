import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BarChart3, Briefcase, CalendarClock, ClipboardList, FilePlus2, GraduationCap, Layers, Search, Send, UserCheck } from 'lucide-react';
import Button from '../components/common/Button';
import ImageFrame from '../components/common/ImageFrame';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { Skeleton } from '../components/common/Skeleton';
import JobCard from '../components/jobs/JobCard';
import { AnimatedHeadline, Reveal } from '../components/motion/Reveal';
import { useAsync } from '../hooks/useAsync';
import { jobService } from '../services/jobService';

function Feature({ icon: Icon, title, text }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-fg-2"><Icon size={17} /></span>
      <div>
        <h3 className="text-[15px] font-medium text-fg">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-fg-3">{text}</p>
      </div>
    </li>
  );
}

function Split({ id, eyebrow, headline, text, features, cta, image, alt, reverse }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className={reverse ? 'lg:order-2' : ''}>
          <ImageFrame src={image} alt={alt} aspect="aspect-[5/4]" />
        </Reveal>
        <div className={reverse ? 'lg:order-1' : ''}>
          <Reveal><p className="eyebrow mb-5">{eyebrow}</p></Reveal>
          <Reveal delay={0.05}><h2 className="display-sans text-[34px] text-fg sm:text-[44px]">{headline}</h2></Reveal>
          <Reveal delay={0.1}><p className="mt-5 max-w-lg text-[15.5px] leading-7 text-fg-2">{text}</p></Reveal>
          <Reveal delay={0.15}><ul className="mt-9 grid gap-6 sm:grid-cols-2">{features.map((f) => <Feature key={f.title} {...f} />)}</ul></Reveal>
          <Reveal delay={0.2}><div className="mt-10"><Link to={cta.to}><Button variant="primary" size="lg">{cta.label}<ArrowRight size={15} /></Button></Link></div></Reveal>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const { hash } = useLocation();
  const jobs = useAsync(() => jobService.list(0, 6), []);

  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    return () => clearTimeout(t);
  }, [hash]);

  const list = jobs.data?.content ?? [];

  return (
    <>
      {/* Section 1 — Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-8 lg:pb-28 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <Reveal y={8}><p className="glass mb-8 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-fg-2"><span className="h-1.5 w-1.5 rounded-full bg-white" />Hiring for tech, end to end</p></Reveal>
            <AnimatedHeadline
              className="display-sans text-[44px] leading-[1.02] text-fg sm:text-[60px] lg:text-[68px]"
              segments={[{ t: 'Where great engineers meet the teams' }, { t: 'worth joining.', serif: true }]}
            />
            <Reveal delay={0.55}><p className="mt-7 max-w-md text-[16px] leading-7 text-fg-2">Browse live roles from verified companies, apply with your academic snapshot in one click, and follow every step of the pipeline.</p></Reveal>
            <Reveal delay={0.7}>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link to="/jobs"><Button variant="primary" size="lg">Explore Jobs<ArrowRight size={15} /></Button></Link>
                <Link to="/register"><Button variant="secondary" size="lg">Start Hiring</Button></Link>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.2} y={24}>
            <ImageFrame src="/assets/hero.jpg" alt="Engineers collaborating" aspect="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
              <div className="glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs text-fg-2"><Layers size={14} />Live roles · verified companies</div>
            </ImageFrame>
          </Reveal>
        </div>
      </section>

      {/* Section 2 — Live featured jobs */}
      <section id="jobs" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <Reveal>
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-4">Live right now</p>
              <h2 className="display-sans text-[34px] text-fg sm:text-[44px]">Featured <span className="serif-accent">openings</span></h2>
            </div>
            <Link to="/jobs"><Button>View all jobs<ArrowRight size={15} /></Button></Link>
          </div>
        </Reveal>
        {jobs.loading ? (
          <div className="grid gap-5 md:grid-cols-2" role="status" aria-label="Loading jobs">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="surface p-6"><div className="flex gap-4"><Skeleton className="h-11 w-11" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-5 w-2/3" /></div></div><Skeleton className="mt-5 h-3 w-3/4" /><Skeleton className="mt-4 h-5 w-1/2" /></div>
            ))}
          </div>
        ) : jobs.error ? (
          <ErrorState error={jobs.error} onRetry={jobs.reload} />
        ) : list.length === 0 ? (
          <EmptyState icon={Briefcase} title="No openings yet" description="New roles appear here the moment employers post them." action={<Link to="/register"><Button variant="primary">Post the first role</Button></Link>} />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {list.map((job, i) => <Reveal key={job.id} delay={(i % 2) * 0.06} y={14}><JobCard job={job} /></Reveal>)}
          </div>
        )}
      </section>

      {/* Section 3 — For Candidates */}
      <Split
        id="candidates"
        eyebrow="For candidates"
        headline={<>Apply once. <span className="serif-accent">Stay in the loop.</span></>}
        text="Your profile carries your academic snapshot into every application, so applying takes a click and tracking takes a glance."
        features={[
          { icon: GraduationCap, title: 'One-Click Academic Snapshot Apply', text: 'CGPA, college and scores pre-filled from your profile.' },
          { icon: ClipboardList, title: 'Application Pipeline', text: 'See each application move from applied to offer.' },
          { icon: CalendarClock, title: 'Interview Schedule', text: 'Every round, date and mode in one calendar.' },
          { icon: UserCheck, title: 'Profile Strength', text: 'A live completion meter shows what to add next.' },
        ]}
        cta={{ to: '/register', label: 'Create candidate account' }}
        image="/assets/candidate.jpg"
        alt="Candidate working on a laptop"
      />

      {/* Section 4 — For Employers */}
      <Split
        id="employers"
        reverse
        eyebrow="For employers"
        headline={<>Hire with <span className="serif-accent">clarity,</span> not chaos.</>}
        text="Post roles, search the talent directory and move applicants through a clear pipeline, all from one workspace."
        features={[
          { icon: FilePlus2, title: 'Post Roles', text: 'Salary, skills, work mode and deadlines in one form.' },
          { icon: Search, title: 'Candidate Search', text: 'Find people by name, skills, college or location.' },
          { icon: BarChart3, title: 'Applicant Status Pipeline', text: 'Screening, interview, offer: update in a click.' },
          { icon: Send, title: 'Interview Scheduling', text: 'Book rounds and share feedback with candidates.' },
        ]}
        cta={{ to: '/register?role=EMPLOYER', label: 'Create employer account' }}
        image="/assets/employer.jpg"
        alt="Hiring team in a meeting"
      />
    </>
  );
}
