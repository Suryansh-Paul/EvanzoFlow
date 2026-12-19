import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { LogoMark } from '../brand/Logo';

const LINKS = [
  { to: '/jobs', label: 'Jobs' },
  { to: '/companies', label: 'Companies' },
  { to: '/#candidates', label: 'For Candidates' },
  { to: '/#employers', label: 'For Employers' },
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Sign up' },
];

const COMPANY_LINKS = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Licenses', to: '/licenses' },
];

const SOCIAL_LINKS = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/suryansh-paul-9129ab415',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <circle cx="5" cy="5" r="2" />
        <rect x="3" y="9" width="4" height="12" rx="0.5" />
        <path d="M10 9h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95C21.6 8.75 22 11.15 22 14.27V21h-4v-5.95c0-1.42-.03-3.25-2-3.25-2 0-2.3 1.55-2.3 3.15V21H10V9z" />
      </svg>
    ),
  },
  {
    label: 'LeetCode',
    href: 'https://leetcode.com/u/Suryansh-Paul/',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    href: 'https://github.com/Suryansh-Paul',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    ),
  },
  {
    label: 'Gmail',
    href: 'mailto:suryanshpaul65@gmail.com',
    external: false,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
      </svg>
    ),
  },
];

export default function PublicFooter() {
  return (
    <footer className="mt-24 border-t border-white/[0.07] px-5 pb-12 pt-16 sm:px-8 lg:px-14">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.1fr_1.4fr] lg:gap-12">
        <div>
          <span className="flex items-center gap-3">
            <LogoMark size={26} />
            <span className="text-[13px] font-semibold tracking-[0.18em] text-fg">EVANZOFLOW</span>
          </span>
          <p className="display mt-7 max-w-sm text-[28px] leading-[1.15] text-fg-2">
            Your career workflow, <span className="serif-accent text-fg">in one calm place.</span>
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-10 text-sm sm:grid-cols-3">
          <div>
            <h3 className="display not-italic mb-4 text-[15px] text-fg-3">Pages</h3>
            <ul className="space-y-3">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-fg-2 transition-colors hover:text-fg">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="display not-italic mb-4 text-[15px] text-fg-3">Company</h3>
            <ul className="space-y-3">
              {COMPANY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-fg-2 transition-colors hover:text-fg">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h3 className="display not-italic mb-4 text-[15px] text-fg-3">Social</h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-fg-2 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.08] hover:text-fg hover:shadow-[0_0_16px_rgba(255,255,255,0.08)] focus-visible:border-white/40 focus-visible:text-fg focus-visible:outline-none active:scale-95"
                >
                  {item.icon}
                </a>
              ))}
            </div>
            <a
              href="mailto:suryanshpaul65@gmail.com"
              className="mt-4 inline-block break-all text-xs text-fg-3 transition-colors hover:text-fg"
            >
              suryanshpaul65@gmail.com
            </a>
          </div>
        </nav>
      </div>

      <div className="mx-auto mt-16 flex max-w-6xl items-center justify-between border-t border-white/[0.07] pt-8 text-[13px] text-fg-3">
        <span>© 2026 EVANZOFLOW. All rights reserved.</span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center gap-2 transition-colors hover:text-fg [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:-translate-y-0.5"
        >
          Back to top <ArrowUp size={14} />
        </button>
      </div>
    </footer>
  );
}
