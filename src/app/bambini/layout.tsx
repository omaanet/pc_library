import type { Metadata } from 'next';
import { kidsFont } from '@/config/fonts';
import '@/styles/kids.css';

export const metadata: Metadata = {
    title: 'L’atlante delle storie di Cornelio Giramondo',
    description: 'Un mondo di racconti per bambini da esplorare, leggere e ascoltare insieme a Cornelio Giramondo.',
};

export default function KidsLayout({ children }: { children: React.ReactNode }) {
    return <div className={`${kidsFont.variable} kids-root flex-1 flex flex-col`}>{children}</div>;
}
