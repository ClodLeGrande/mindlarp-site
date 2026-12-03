import type { Metadata } from 'next';
import { DocsView } from '@/components/DocsView';

export const metadata: Metadata = {
  title: 'Documentation — MindLarp API & SDKs',
  description:
    'Quickstart, model parameters, tool execution, and rate limits for Larp 1 and Larp 1 Coder.',
};

export default function DocsPage() {
  return <DocsView />;
}
