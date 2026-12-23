import { DEFAULT_MAINTENANCE_MESSAGE } from '@/config/library-maintenance';
import { getLibraryMaintenance } from '@/lib/db/queries/library-maintenance';
import HomePage from './home-page';

export default async function Page() {
    const { enabled, message } = await getLibraryMaintenance();
    return <HomePage maintenanceMessage={enabled ? message.trim() || DEFAULT_MAINTENANCE_MESSAGE : null} />;
}
