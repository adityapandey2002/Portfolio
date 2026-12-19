import { Award, GraduationCap } from 'lucide-react';

const DEGREES = [
  {
    period: '2023 – 2025 · Postgraduate',
    degree: 'Master of Computer Applications (MCA)',
    school: 'Pondicherry University (Central University), Puducherry',
    desc: 'Specialized in Data Structures, Distributed Database Systems, Cloud Architecture, Network Protocols, and Applied Machine Learning.',
  },
  {
    period: '2022 – 2023 · Postgraduate Diploma',
    degree: 'Master of Arts in Political Science & Government',
    school: 'Prof. Rajendra Singh (Rajju Bhaiya) University, Prayagraj',
    desc: 'Focused on Public Administration, Democratic Institutions, Comparative Public Policy, and State Welfare Systems.',
  },
  {
    period: '2019 – 2022 · Undergraduate',
    degree: 'Bachelor of Science (BSc) in Mathematics',
    school: 'Dr. Rammanohar Lohia Avadh University, Ayodhya',
    desc: 'Core training in Real Analysis, Linear Algebra, Probability Theory, Discrete Mathematics, and Numerical Methods.',
  },
] as const;

const CERTS = [
  {
    issuer: 'IBM · Professional',
    title: 'IBM Data Science Professional Certificate',
    desc: 'Verified mastery across Python, SQL extraction, statistical analysis, predictive modeling, and visualization.',
  },
  {
    issuer: 'NPTEL / IIT · National',
    title: 'NPTEL IIT Certifications (Python & R for Data Science)',
    desc: 'Algorithmic computing, statistical hypothesis testing, experimental design, and data wrangling under IIT faculty.',
  },
  {
    issuer: 'MSME · Govt of India',
    title: 'MSME Python-Based Data Analysis Certification',
    desc: 'Hands-on training for automated business intelligence, data pipeline engineering, and dashboard synthesis.',
  },
  {
    issuer: 'Leadership · Community',
    title: 'Founder & Head — Sangam Cultural Group',
    desc: 'Founded and directed inter-collegiate cultural initiatives, mentoring 40+ student volunteers across institutional festivals.',
  },
] as const;

export function V3Education() {
  return (
    <section id="education" className="v3-section">
      <div className="v3-container space-y-8">
        <div className="space-y-1.5">
          <span
            className="v3-mono text-[11px] font-semibold uppercase tracking-[0.18em] block"
            style={{ color: 'var(--v3-primary)' }}
          >
            03 &middot; Credentials &amp; Foundation
          </span>
          <h2
            className="v3-display v3-section-h2 font-bold tracking-tight"
            style={{ color: 'var(--v3-ink)' }}
          >
            Education &amp; Accreditations
          </h2>
        </div>

        {/* V2-style balanced 2-column split using clean hairlines */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Formal Degrees */}
          <div className="v3-card overflow-hidden flex flex-col">
            <div
              className="flex items-center justify-between px-6 py-4"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                borderBottom: '1px solid var(--v3-line)',
              }}
            >
              <h3 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                Formal University Degrees
              </h3>
              <GraduationCap className="h-5 w-5" style={{ color: 'var(--v3-primary)' }} />
            </div>

            <div className="divide-y flex-1" style={{ borderColor: 'var(--v3-line)' }}>
              {DEGREES.map((deg) => (
                <div
                  key={deg.degree}
                  className="px-6 py-5 space-y-1.5"
                  style={{ borderColor: 'var(--v3-line)' }}
                >
                  <div
                    className="v3-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    {deg.period}
                  </div>
                  <h4
                    className="v3-display text-base sm:text-lg font-bold"
                    style={{ color: 'var(--v3-ink)' }}
                  >
                    {deg.degree}
                  </h4>
                  <p className="text-xs font-semibold" style={{ color: 'var(--v3-accent)' }}>
                    {deg.school}
                  </p>
                  <p
                    className="text-xs sm:text-[13px] leading-relaxed pt-0.5"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    {deg.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Accreditations & Leadership */}
          <div className="v3-card overflow-hidden flex flex-col">
            <div
              className="flex items-center justify-between px-6 py-4"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                borderBottom: '1px solid var(--v3-line)',
              }}
            >
              <h3 className="v3-display text-lg font-bold" style={{ color: 'var(--v3-ink)' }}>
                Accreditations &amp; Leadership
              </h3>
              <Award className="h-5 w-5" style={{ color: 'var(--v3-accent)' }} />
            </div>

            <div className="divide-y flex-1" style={{ borderColor: 'var(--v3-line)' }}>
              {CERTS.map((cert) => (
                <div
                  key={cert.title}
                  className="px-6 py-4 space-y-1"
                  style={{ borderColor: 'var(--v3-line)' }}
                >
                  <div
                    className="v3-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]"
                    style={{ color: 'var(--v3-primary)' }}
                  >
                    {cert.issuer}
                  </div>
                  <h4
                    className="v3-display text-sm sm:text-base font-bold"
                    style={{ color: 'var(--v3-ink)' }}
                  >
                    {cert.title}
                  </h4>
                  <p
                    className="text-xs sm:text-[13px] leading-relaxed"
                    style={{ color: 'var(--v3-ink-2)' }}
                  >
                    {cert.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
