import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUp } from 'lucide-react';
import { LogoMark } from '../components/brand/Logo';

const EFFECTIVE_DATE = 'December 18, 2026';
const CONTACT_EMAIL = 'suryanshpaul65@gmail.com';

const TABS = [
  { key: 'privacy', label: 'Privacy Policy', to: '/privacy' },
  { key: 'terms', label: 'Terms & Conditions', to: '/terms' },
  { key: 'licenses', label: 'Licenses', to: '/licenses' },
];

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    accent: 'Your data, handled with clarity.',
    intro:
      'This Privacy Policy explains how EVANZOFLOW collects, uses, stores, and protects personal information when you create an account, apply for jobs, post openings, or browse the platform.',
    sections: [
      {
        heading: '1. Information We Collect',
        paragraphs: [
          'When you use EVANZOFLOW, we collect the information you choose to provide so your profile and application workflows function properly.',
        ],
        bullets: [
          'Account details: full name, email address, hashed password, and account role (Candidate or Employer).',
          'Candidate profile details: headline, bio, location, phone number, education history, graduation year, CGPA, school and college details, percentage scores, skills, and portfolio links (such as GitHub or LinkedIn).',
          'Employer profile details: recruiter title, company information, and job listings you publish.',
          'Uploaded files: profile photographs and resume documents submitted through your account.',
          'Technical and session data: authentication tokens, basic request logs, and timestamps necessary to keep the service secure and operational.',
        ],
      },
      {
        heading: '2. How We Use Your Information',
        paragraphs: [
          'We process your data strictly to operate and improve EVANZOFLOW:',
        ],
        bullets: [
          'To create, authenticate, and maintain your Candidate or Employer account.',
          'To display job listings, process applications, schedule interviews, and track hiring statuses.',
          'To show your profile information and uploaded resume to employers when you apply or choose to share your profile.',
          'To deliver optional AI-assisted tools—such as resume analysis, job description drafts, or screening summaries—when you explicitly trigger them.',
          'To diagnose errors, prevent abuse, and maintain platform performance and security.',
        ],
      },
      {
        heading: '3. AI-Assisted Features',
        paragraphs: [
          'Certain EVANZOFLOW features process text you submit (for example, resume text or job descriptions) through an external AI service to generate structured feedback or draft copy. We recommend avoiding the submission of sensitive government identifiers, financial account numbers, or confidential third-party secrets inside prompts or uploaded documents.',
        ],
      },
      {
        heading: '4. Cookies and Local Storage',
        paragraphs: [
          'EVANZOFLOW uses browser storage and essential session mechanisms (including JWT-based authentication) to keep you signed in and preserve interface preferences. We do not sell browsing histories or run third-party advertising trackers across external sites.',
        ],
      },
      {
        heading: '5. How Information Is Shared',
        paragraphs: [
          'We do not sell or rent your personal information. Information is shared only in the following circumstances:',
        ],
        bullets: [
          'Between candidates and employers as required to submit, review, and manage job applications and interviews.',
          'With hosting, database, or AI infrastructure providers supporting the operation of the platform.',
          'When required to comply with applicable law, respond to lawful requests, or protect the safety and integrity of users and the service.',
        ],
      },
      {
        heading: '6. Data Retention and Your Controls',
        paragraphs: [
          'You can view, update, or replace your profile details and uploaded files from your account settings at any time. If you delete your account, we remove your primary user record from the active database; residual backup copies or uploaded file artifacts may persist temporarily until scheduled cleanup cycles complete.',
          `If you have questions about your stored information or would like to request manual removal of an uploaded file, email ${CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '7. Security',
        paragraphs: [
          'We apply practical safeguards such as password hashing, role-based access control, and authenticated API endpoints to protect user data. However, no internet-connected system or storage service can guarantee complete immunity against unauthorized access, so please use a strong, unique password for your account.',
        ],
      },
      {
        heading: '8. Children’s Privacy',
        paragraphs: [
          'EVANZOFLOW is intended for students, professionals, and hiring teams. The platform is not directed at children under 13, and we do not knowingly collect personal data from children.',
        ],
      },
      {
        heading: '9. Changes to This Policy',
        paragraphs: [
          'We may update this Privacy Policy as features evolve. Material changes will be reflected by an updated effective date at the top of this page. Continued use of EVANZOFLOW after an update indicates acceptance of the revised policy.',
        ],
      },
      {
        heading: '10. Contact',
        paragraphs: [
          `For privacy questions, data inquiries, or removal requests, contact us at ${CONTACT_EMAIL}.`,
        ],
      },
    ],
  },

  terms: {
    title: 'Terms & Conditions',
    accent: 'Clear expectations for candidates and employers.',
    intro:
      'These Terms & Conditions govern your access to and use of EVANZOFLOW. By creating an account, uploading files, or browsing listings on the platform, you agree to be bound by these terms.',
    sections: [
      {
        heading: '1. Accounts and Eligibility',
        paragraphs: [
          'You must provide accurate, up-to-date information when registering for a Candidate or Employer account. You are responsible for maintaining the confidentiality of your login credentials and for all activity carried out under your account.',
        ],
      },
      {
        heading: '2. Platform Purpose',
        paragraphs: [
          'EVANZOFLOW provides job discovery, profile management, application tracking, interview coordination, and optional AI-assisted workflow tools. EVANZOFLOW does not act as an employment agency, does not guarantee job offers or candidate availability, and is not a party to employment agreements made between users.',
        ],
      },
      {
        heading: '3. User Content and Uploads',
        paragraphs: [
          'You retain ownership of the content you submit, including resumes, profile photographs, bios, company descriptions, and job listings. By uploading or posting content, you grant EVANZOFLOW a limited, non-exclusive license to store, process, and display that content solely to operate and provide the platform.',
          'You confirm that you have the right to upload any file or information you submit and that it does not infringe third-party intellectual property, privacy, or confidentiality rights.',
        ],
      },
      {
        heading: '4. Acceptable Use',
        paragraphs: ['When using EVANZOFLOW, you agree not to:'],
        bullets: [
          'Post misleading, fraudulent, discriminatory, or unlawful job listings or candidate profiles.',
          'Upload malware, executable files, malicious scripts, or content designed to disrupt the service.',
          'Scrape data, bypass authentication or rate controls, or probe restricted endpoints without authorization.',
          'Impersonate another person, company, or recruiter, or harvest contact information for unsolicited spam.',
        ],
      },
      {
        heading: '5. AI-Generated Output',
        paragraphs: [
          'AI-assisted resume reviews, screening summaries, and job description drafts are provided strictly as informational starting points. Output can be incomplete or inaccurate, and candidates and employers remain solely responsible for reviewing, verifying, and deciding how to use any generated content—especially in hiring decisions.',
        ],
      },
      {
        heading: '6. Third-Party Links',
        paragraphs: [
          'Profiles, job postings, and footer sections may link to external websites such as GitHub, LinkedIn, LeetCode, or personal portfolios. EVANZOFLOW does not control and is not responsible for the content, availability, or privacy practices of third-party websites.',
        ],
      },
      {
        heading: '7. Intellectual Property',
        paragraphs: [
          'The EVANZOFLOW name, visual mark, interface design, and original source code are protected by applicable intellectual property laws. Except where open-source components state otherwise on our Licenses page, you may not copy, resell, or redistribute platform branding without permission.',
        ],
      },
      {
        heading: '8. Availability and Disclaimers',
        paragraphs: [
          'EVANZOFLOW is provided on an “as is” and “as available” basis without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, or uninterrupted availability. Features may be modified, paused, or discontinued during active development.',
        ],
      },
      {
        heading: '9. Limitation of Liability',
        paragraphs: [
          'To the fullest extent permitted by applicable law, EVANZOFLOW and its operator will not be liable for any indirect, incidental, consequential, or punitive damages, including lost job opportunities, lost profits, or loss of data arising from your use of or inability to use the platform.',
        ],
      },
      {
        heading: '10. Suspension and Termination',
        paragraphs: [
          'You may stop using EVANZOFLOW and delete your account at any time. We reserve the right to restrict, suspend, or remove accounts or listings that violate these terms, jeopardize security, or abuse platform resources.',
        ],
      },
      {
        heading: '11. Governing Law and Updates',
        paragraphs: [
          'These terms are governed by the applicable laws of the jurisdiction in which the platform operator resides, without regard to conflict-of-law principles. We may revise these terms from time to time; updated versions take effect when published with a revised effective date.',
        ],
      },
      {
        heading: '12. Contact',
        paragraphs: [
          `If you have questions about these Terms & Conditions, please contact ${CONTACT_EMAIL}.`,
        ],
      },
    ],
  },

  licenses: {
    title: 'Licenses & Attributions',
    accent: 'Open-source tools powering EVANZOFLOW.',
    intro:
      'EVANZOFLOW is built on widely trusted open-source libraries, frameworks, and runtime platforms. Each component remains subject to its respective license terms provided by its maintainers.',
    sections: [
      {
        heading: 'Frontend Ecosystem',
        bullets: [
          'React — MIT License. User interface rendering and component architecture.',
          'Vite — MIT License. Frontend build tooling and development server.',
          'React Router — MIT License. Client-side routing and navigation.',
          'Tailwind CSS — MIT License. Utility-first styling framework.',
          'Lucide — ISC License. Minimal interface iconography.',
        ],
      },
      {
        heading: 'Backend & Infrastructure',
        bullets: [
          'Spring Boot & Spring Security — Apache License 2.0. REST API framework, validation, and authentication layer.',
          'MySQL — Subject to Oracle’s applicable open-source or commercial license terms. Relational data storage.',
          'Redis — Subject to Redis’s applicable distribution license terms. In-memory caching layer.',
        ],
      },
      {
        heading: 'Brand Marks & External Icons',
        paragraphs: [
          'Third-party names and marks (including LinkedIn, GitHub, LeetCode, and Gmail) belong to their respective owners and are used solely to identify external profile and contact links.',
        ],
      },
      {
        heading: 'Platform Attribution & Source Inquiries',
        paragraphs: [
          'All original EVANZOFLOW interface copy, branding, and custom application code remain the property of its author unless explicitly licensed otherwise in the corresponding GitHub repository.',
          `For licensing questions or attribution notices, reach out at ${CONTACT_EMAIL} or visit https://github.com/Suryansh-Paul.`,
        ],
      },
    ],
  },
};

export default function LegalPage({ page = 'privacy' }) {
  const navigate = useNavigate();
  const content = LEGAL_CONTENT[page] || LEGAL_CONTENT.privacy;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${content.title} — EVANZOFLOW`;
  }, [page, content.title]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-fg">
      {/* Minimal top header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#050505]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <LogoMark size={24} />
            <span className="text-[13px] font-semibold tracking-[0.18em] text-fg">EVANZOFLOW</span>
          </Link>
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-fg-2 transition-colors hover:border-white/25 hover:bg-white/[0.07] hover:text-fg"
          >
            <ArrowLeft size={14} /> Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pb-20 pt-14 sm:px-8">
        {/* Document switcher */}
        <nav aria-label="Legal documents" className="mb-10 flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const active = tab.key === page;
            return (
              <Link
                key={tab.key}
                to={tab.to}
                className={`rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-white/30 bg-white/[0.09] text-fg'
                    : 'border-white/[0.08] bg-white/[0.02] text-fg-3 hover:border-white/20 hover:text-fg-2'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Heading block */}
        <div className="border-b border-white/[0.08] pb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-fg-3">
            Effective {EFFECTIVE_DATE}
          </p>
          <h1 className="display mt-4 text-4xl leading-tight text-fg sm:text-5xl">
            {content.title}
          </h1>
          <p className="serif-accent mt-3 text-xl text-fg-2">{content.accent}</p>
          <p className="mt-6 max-w-2xl text-[15px] leading-7 text-fg-2">{content.intro}</p>
        </div>

        {/* Legal body sections */}
        <div className="mt-12 space-y-10">
          {content.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-lg font-medium tracking-[-0.01em] text-fg">
                {section.heading}
              </h2>
              {section.paragraphs?.map((text, idx) => (
                <p key={idx} className="text-[15px] leading-7 text-fg-2">
                  {text}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2.5 pl-5 text-[15px] leading-7 text-fg-2 marker:text-fg-3 list-disc">
                  {section.bullets.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Document footer */}
        <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-[13px] text-fg-3">
          <span>© 2026 EVANZOFLOW. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-fg">
              {CONTACT_EMAIL}
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 transition-colors hover:text-fg [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:-translate-y-0.5"
            >
              Back to top <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
