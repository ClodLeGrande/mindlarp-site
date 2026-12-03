import type { Metadata } from 'next';
import { ModelsView } from '@/components/ModelsView';

export const metadata: Metadata = {
  title: 'Models — Larp 1 & Larp 1 Coder',
  description:
    'Explore Larp 1 for multi-step reasoning and Larp 1 Coder for repository-scale software engineering.',
};

export default function ModelsPage() {
  return <ModelsView />;
}
