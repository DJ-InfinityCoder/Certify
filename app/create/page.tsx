import type { Metadata } from 'next';
import CreatePageClient from './CreatePageClient';

export const metadata: Metadata = {
  title: 'Create Certificates — Certify',
  description: 'Upload your template, design your layout, import data, and generate bulk certificates.',
};

export default function CreatePage() {
  return <CreatePageClient />;
}
