import { CollectorRecord, CollectorOptions } from '../../types';
import { fetchWebPage } from '../../helpers/http';
import { SPANISH_MONTHS_FULL } from '../../helpers/date';
import { extractTableData } from '../../helpers/html';
import {
	expandDailyColumns,
	toDailyTimeSeriesRecords
} from '../../helpers/table';
import { LOCALES } from '../../helpers/numeric';

const UF_BASE_URL = 'https://si3.bcentral.cl/indicadoressiete/secure/Serie.aspx?gcode=UF&param=RABmAFYAWQB3AGYAaQBuAEkALQAzADUAbgBNAGgAaAAkADUAVwBQAC4AbQBYADAARwBOAGUAYwBjACMAQQBaAHAARgBhAGcAUABTAGUAYwBsAEMAMQA0AE0AawBLAF8AdQBDACQASABzAG0AXwA2AHQAawBvAFcAZwBKAEwAegBzAF8AbgBMAHIAYgBDAC4ARQA3AFUAVwB4AFIAWQBhAEEAOABkAHkAZwAxAEEARAA=';

// Range of years to fetch - UF data available from 1977
const MIN_YEAR = 1977;

/**
 * Collector for Unidad de Fomento (UF) daily values from Banco Central de Chile
 *
 * The UF is a Chilean unit of account indexed to inflation. This collector
 * fetches daily UF values in Chilean pesos from the Banco Central website.
 *
 * @param options - Optional collector options
 * @param options.lastDate - If provided, only fetch years after this date for incremental updates
 * @yields CollectorRecord objects with daily UF values
 *
 * @example
 * ```typescript
 * // Full historical fetch
 * for await (const record of collect()) {
 *   console.log(record);
 * }
 *
 * // Incremental fetch from last known date
 * const lastDate = new Date('2024-01-01');
 * for await (const record of collect({ lastDate })) {
 *   console.log(record);
 * }
 * ```
 */
export async function* collect(options?: CollectorOptions): AsyncGenerator<CollectorRecord> {
	const currentYear = new Date().getFullYear();

	// Determine which years to fetch
	// If lastDate is provided, start from that year (for incremental fetching)
	// Otherwise, fetch all available historical data
	const startYear = options?.lastDate
		? options.lastDate.getFullYear()
		: MIN_YEAR;

	// Fetch data for each year from startYear to current year
	for (let year = startYear; year <= currentYear; year++) {
		// TODO: For now, we only support fetching the current year's data
		// because we need to reverse engineer how to construct URLs for different years
		// The Banco Central page uses ASP.NET with complex encoded parameters
		// that change based on the year selection.
		//
		// For the initial implementation, we'll fetch the default year (current year)
		// and can extend this later to support historical years.
		if (year !== currentYear) {
			continue; // Skip for now - implement year-specific URLs later
		}

		const html = await fetchWebPage(UF_BASE_URL);
		const { headers, rows } = extractTableData(html, '#gr', {
			headerCellSelector: 'th'
		});

		// Expand daily columns: rows are days (1-31), columns are months
		const dailyDataPoints = expandDailyColumns(rows, year, headers, SPANISH_MONTHS_FULL);

		// Convert to CollectorRecord format
		const records = toDailyTimeSeriesRecords(dailyDataPoints, 'banco-central-uf', {
			tipo: 'valor_diario',
			unidad: 'pesos_chilenos',
			fuente: 'indicadores_diarios_bcentral'
		}, LOCALES.ES_CL);

		yield* records;
	}
}
