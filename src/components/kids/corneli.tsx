import { CORNELI_IMAGE } from '@/config/kids';
import { cn } from '@/lib/utils';

/** Cornelio Giramondo artwork, treated as a plain image asset (see `CORNELI_IMAGE`). */
export function Corneli({ className, alt = 'Cornelio Giramondo' }: { className?: string; alt?: string }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={CORNELI_IMAGE} alt={alt} width={720} height={1020} className={cn('kids-corneli', className)} draggable={false} fetchPriority="high" />
    );
}
