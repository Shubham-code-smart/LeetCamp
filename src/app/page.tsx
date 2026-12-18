import { getAllCompanies } from '@/lib/db';
import { CompanyDirectory } from '@/components/CompanyDirectory';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'LeetCamp — Company-wise LeetCode & DSA Patterns',
  description: 'Prepare for coding interviews with company-wise LeetCode questions and curated DSA patterns.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'LeetCamp — Company-wise LeetCode & DSA Patterns',
    description: 'Prepare for coding interviews with company-wise LeetCode questions and curated DSA patterns.',
  },
};

export default async function HomePage() {
  const companies = getAllCompanies();

  return (
    <div>
      <CompanyDirectory initialCompanies={companies} />
    </div>
  );
}
