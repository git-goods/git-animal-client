import { JetBrains_Mono } from 'next/font/google';

import { Xmas2026App } from './Xmas2026App';

import './xmas.css';

const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '700'], display: 'swap' });

export function Xmas2026Content() {
  return (
    <section className={mono.className}>
      <Xmas2026App />
    </section>
  );
}
