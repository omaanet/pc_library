import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { DEFAULT_LIBRARY_MAINTENANCE, isLibraryMaintenance } from '../config/library-maintenance.ts';

test('maintenance requires a boolean switch and plain text', () => {
    assert.ok(isLibraryMaintenance(DEFAULT_LIBRARY_MAINTENANCE));
    for (const value of [null, {}, { enabled: 'false', message: '' }, { enabled: true, message: null }]) {
        assert.equal(isLibraryMaintenance(value), false);
    }
});

test('maintenance persists independently of the kids library across migration and toggles', async (t) => {
    process.env.DATABASE_URL = 'postgresql://fixture:fixture@localhost/fixture';
    const db = new PGlite();
    t.after(() => db.close());
    const { getNeonClient } = await import('./db/client.ts');
    t.mock.method(getNeonClient(), 'query', async (sql, params) => (await db.query(sql, params)).rows);
    const { getLibraryMaintenance, updateLibraryMaintenance } = await import('./db/queries/library-maintenance.ts');
    const { getKidsLibraryEnabled, updateKidsLibraryEnabled } = await import('./db/queries/kids-library-setting.ts');
    await db.exec(await readFile('scripts/migrations/20260828_add_book_access_setting.sql', 'utf8'));
    await updateKidsLibraryEnabled(true);
    assert.deepEqual(await getLibraryMaintenance(), DEFAULT_LIBRARY_MAINTENANCE);
    await updateLibraryMaintenance(DEFAULT_LIBRARY_MAINTENANCE);
    await assert.rejects(updateLibraryMaintenance({ enabled: true, message: '' }), { code: '42703' });

    const migration = await readFile('scripts/migrations/20261223_library_maintenance.sql', 'utf8');
    await db.exec(migration);
    assert.deepEqual(await getLibraryMaintenance(), DEFAULT_LIBRARY_MAINTENANCE);
    const message = "L'archivio è in aggiornamento.\nA presto!";
    await updateLibraryMaintenance({ enabled: true, message: `  ${message}  ` });
    await db.exec(migration);
    assert.equal(await getKidsLibraryEnabled(), true);
    await updateKidsLibraryEnabled(false);
    assert.deepEqual(await getLibraryMaintenance(), { enabled: true, message });
    await updateLibraryMaintenance({ enabled: false, message });
    assert.deepEqual(await getLibraryMaintenance(), { enabled: false, message });
    assert.equal(await getKidsLibraryEnabled(), false);
});
