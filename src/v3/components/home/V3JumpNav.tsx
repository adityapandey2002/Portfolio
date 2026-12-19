'use client';

import { V3SectionJumpNav, type V3JumpSection } from '@/v3/components/V3SectionJumpNav';

const HOME_SECTIONS: readonly V3JumpSection[] = [
  { id: 'experience', num: '01', label: 'Experience' },
  { id: 'systems', num: '02', label: 'Systems' },
  { id: 'education', num: '03', label: 'Education' },
  { id: 'pipeline', num: '04', label: 'Pipeline' },
  { id: 'skills-radar', num: '05', label: 'Skills' },
  { id: 'console', num: '06', label: 'Shell & AI' },
  { id: 'dispatch', num: '07', label: 'Contact' },
] as const;

export function V3JumpNav() {
  return (
    <V3SectionJumpNav
      sections={HOME_SECTIONS}
      ariaLabel="Jump to a home section"
      layoutId="v3-home-jump-active"
      testId="v3-home-jump-nav"
    />
  );
}
