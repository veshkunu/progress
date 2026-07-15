import { Construction } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';

// Temporary stand-in for pages built in later steps.
export default function Placeholder({ title, step }) {
  return (
    <div>
      <PageHeader title={title} />
      <EmptyState
        icon={Construction}
        title={`${title} coming soon`}
        description={step ? `This page is built in Step ${step}.` : 'Under construction.'}
      />
    </div>
  );
}
