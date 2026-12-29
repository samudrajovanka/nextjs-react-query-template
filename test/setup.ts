import { mock } from 'bun:test';

const font = () => ({ className: 'font', variable: '--font', style: { fontFamily: 'font' } });

mock.module('next/font/google', () => ({ Inter: font }));
