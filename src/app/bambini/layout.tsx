import type { Metadata } from 'next';
import { kidsFont } from '@/config/fonts';
import '@/styles/kids.css';

export const metadata: Metadata = {
    title: 'Il mondo di Corneli',
    description: 'Racconti per bambini da leggere e ascoltare insieme a Corneli Giramondo.',
};

export default function KidsLayout({ children }: { children: React.ReactNode }) {
    return <div className={`${kidsFont.variable} kids-root flex-1 flex flex-col`}>{children}</div>;
}
