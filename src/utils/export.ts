import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { buildCsvExport, buildFullExport } from '@/db/dataManagement';
import { todayDateOnly } from './date';

function exportsDir(): Directory {
  const dir = new Directory(Paths.cache, 'menotrack-exports');
  if (!dir.exists) dir.create();
  return dir;
}

async function shareFile(uri: string, mimeType: string, uti: string, dialogTitle: string): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(uri, { mimeType, dialogTitle, UTI: uti });
}

// Full local backup — every table, as-is. Intended for the user's own records / re-import.
export async function exportDataAsJson(): Promise<void> {
  const data = await buildFullExport();
  const dir = exportsDir();
  const file = new File(dir, `menotrack-export-${todayDateOnly()}.json`);
  if (file.exists) file.delete();
  file.write(JSON.stringify(data, null, 2));
  await shareFile(file.uri, 'application/json', 'public.json', 'Export MenoTrack Data (JSON)');
}

// One combined CSV, each table under its own "# filename.csv" section header.
export async function exportDataAsCsv(): Promise<void> {
  const data = await buildFullExport();
  const csvFiles = buildCsvExport(data);
  const combined = Object.entries(csvFiles)
    .map(([name, content]) => `# ${name}\n${content}`)
    .join('\n\n');
  const dir = exportsDir();
  const file = new File(dir, `menotrack-export-${todayDateOnly()}.csv`);
  if (file.exists) file.delete();
  file.write(combined);
  await shareFile(file.uri, 'text/csv', 'public.comma-separated-values-text', 'Export MenoTrack Data (CSV)');
}
