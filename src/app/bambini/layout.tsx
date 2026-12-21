import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DEFAULT_KIDS_LIBRARY_ENABLED } from '@/config/kids';
import { getKidsLibraryEnabled } from '@/lib/db/queries/kids-library-setting';
import { kidsFont } from '@/config/fonts';
import '@/styles/kids.css';

export const metadata: Metadata = {
    title: 'L’atlante delle storie di Cornelio Giramondo',
    description: 'Un mondo di racconti per bambini da esplorare, leggere e ascoltare insieme a Cornelio Giramondo.',
};

export default async function KidsLayout({ children }: { children: React.ReactNode }) {
    // The whole kids area (library and reader) is switched on/off from "Gestisci Pagine".
    const enabled = await getKidsLibraryEnabled().catch(() => DEFAULT_KIDS_LIBRARY_ENABLED);
    if (!enabled) notFound();

    return <div className={`${kidsFont.variable} kids-root flex-1 flex flex-col`}>{children}</div>;
}
