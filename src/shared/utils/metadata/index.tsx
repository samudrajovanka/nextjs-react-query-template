import type { Metadata } from 'next';

import app from '@/shared/config/app';

import type { GenerateMetadataOptions } from './types';

const generateMetadata = (metadata?: Partial<Metadata>, options?: GenerateMetadataOptions): Metadata => {
  let title = metadata?.title ?? app.name;
  const description = metadata?.description ?? app.description;

  if (options?.withSuffix && typeof title === 'string') {
    title += ` | ${app.name}`;
  }

  const metadataResult: Metadata = {
    ...metadata,
    title,
    description,
    keywords: metadata?.keywords ?? app.keywords,
    applicationName: app.name,
    metadataBase: metadata?.metadataBase ?? new URL(app.siteUrl),
    openGraph: {
      type: 'website',
      siteName: app.name,
      ...metadata?.openGraph,
      title,
      description
    }
  };

  return metadataResult;
};

export default generateMetadata;
