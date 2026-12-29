const app = {
  name: 'Web Name',
  description: 'Description of web application',
  keywords: ['your', 'keywords'],
  storagePrefix: 'web-name:',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api'
  }
};

export default app;
