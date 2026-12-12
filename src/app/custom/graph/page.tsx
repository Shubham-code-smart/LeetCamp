import { Metadata } from 'next';
import { CustomGraphSection } from '@/components/custom/CustomGraphSection';

export const metadata: Metadata = {
  title: 'My Custom Graph Problems | LeetCamp',
  description: 'Personalized Graph algorithms problem list with custom questions and AI company suggestions',
  alternates: {
    canonical: '/custom/graph',
  },
};

export default function CustomGraphPage() {
  return (
    <div className="py-4">
      <CustomGraphSection />
    </div>
  );
}