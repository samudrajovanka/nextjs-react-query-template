import { expect, test } from 'bun:test';

import generateMetadata from '..';

test('adds the app name to string titles only', () => {
  expect(generateMetadata({ title: 'Home' }, { withSuffix: true }).title).toBe('Home | Web Name');
  expect(generateMetadata({ title: { absolute: 'Home' } }, { withSuffix: true }).title).toEqual({ absolute: 'Home' });
});

test('keeps custom Open Graph fields', () => {
  expect(generateMetadata({ openGraph: { images: ['/og.png'] } }).openGraph).toMatchObject({ images: ['/og.png'] });
});
