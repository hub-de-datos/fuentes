import { CollectorRecord, CollectorOptions } from '../../types';
import { fetchWebPage } from '../../helpers/http';
import { SPANISH_MONTHS_SHORT, SPANISH_MONTHS_FULL, createUTCTimestamp } from '../../helpers/date';
import { parseNumericValue, isValidNumericValue, LOCALES } from '../../helpers/numeric';
import { load } from 'cheerio';

// UF data available from 1990 onwards in SII
const MIN_YEAR = 1990;

// SII changed URL structure in 2013
const URL_CHANGE_YEAR = 2013;

/**
 * Generate the SII URL for a specific year
 * Note: SII changed their URL structure in 2013
 */
function getSIIUrlForYear(year: number): string {
	if (year >= URL_CHANGE_YEAR) {
		return `https://www.sii.cl/valores_y_fechas/uf/uf${year}.htm`;
	} else {
		return `https://www.sii.cl/pagina/valores/uf/uf${year}.htm`;
	}
}

/**
 * Collector for Unidad de Fomento (UF) daily values from SII (Servicio de Impuestos Internos)
 *
 * The UF is a Chilean unit of account indexed to inflation. This collector
 * fetches daily UF values in Chilean pesos from the SII website, which provides
 * a simpler and more accessible interface than the Banco Central's ASP.NET-based system.
 *
 * Data is available from 1990 onwards with a simple URL pattern per year.
 *
 * @param options - Optional collector options
 * @param options.lastDate - If provided, only fetch years after this date for incremental updates
 * @yields CollectorRecord objects with daily UF values
 *
 * @example
 * ```typescript
 * // Full historical fetch (1990-present)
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

	// Always fetch all available historical data from MIN_YEAR to present
	// The database upsert logic will efficiently handle existing records
	// This ensures we don't miss any historical data when the structure changes
	const startYear = MIN_YEAR;

	// Fetch data for each year from startYear to current year
	for (let year = startYear; year <= currentYear; year++) {
		const url = getSIIUrlForYear(year);
		const html = await fetchWebPage(url);
		const $ = load(html);

		// SII has two different HTML formats:
		// - Pre-2013: Single yearly table (class="tabla") with days as rows, months as columns
		// - 2013+: Multiple monthly tables (Bootstrap) with 3 day-value pairs per row
		if (year < URL_CHANGE_YEAR) {
			// OLD FORMAT: Yearly table with days as rows and months as columns
			yield* parseYearlyTable($, year);
		} else {
			// NEW FORMAT: Monthly tables with 3 day-value pairs per row
			yield* parseMonthlyTables($, year);
		}
	}
}

/**
 * Parse old format (pre-2013): Yearly table with days as rows and months as columns
 */
function* parseYearlyTable($: any, year: number): Generator<CollectorRecord> {
	const table = $('table.tabla');

	if (!table.length) return;

	// Parse header row to get month column mappings
	const headerCells = table.find('thead tr th').toArray();
	const monthColumns: Array<number | null> = [];

	for (const cell of headerCells) {
		const monthText = $(cell).text().trim();
		const monthNumber = SPANISH_MONTHS_SHORT[monthText];
		monthColumns.push(monthNumber || null);
	}

	// Parse data rows (each row represents a day)
	const dataRows = table.find('tbody tr').toArray();

	for (const row of dataRows) {
		const cells = $(row).find('th, td').toArray();

		if (cells.length === 0) continue;

		// First cell is the day number
		const dayText = $(cells[0]).text().trim();
		const day = parseInt(dayText, 10);

		if (isNaN(day) || day < 1 || day > 31) continue;

		// Process each month column (starting from index 1)
		for (let i = 1; i < cells.length && i < monthColumns.length; i++) {
			const monthNumber = monthColumns[i];
			if (!monthNumber) continue;

			const valueText = $(cells[i]).text().trim();

			// Skip empty cells
			if (!valueText || valueText === '&nbsp;') continue;

			// Parse value
			const value = parseNumericValue(valueText, LOCALES.ES_CL);
			if (!isValidNumericValue(value)) continue;

			// Create timestamp for this date
			const timestamp = createUTCTimestamp(year, monthNumber, day);

			// Yield record
			yield {
				source_id: 'sii-uf',
				timestamp,
				value,
				metadata: {
					tipo: 'valor_diario',
					unidad: 'pesos_chilenos',
					fuente: 'sii'
				}
			};
		}
	}
}

/**
 * Parse new format (2013+): Monthly tables with 3 day-value pairs per row
 */
function* parseMonthlyTables($: any, year: number): Generator<CollectorRecord> {
	const tables = $('table.table.table-hover.table-bordered');

	for (const table of tables) {
		const $table = $(table);

		// Extract month name from header
		const monthHeader = $table.find('th h2').first().text().trim();
		const monthNumber = SPANISH_MONTHS_FULL[monthHeader];

		if (!monthNumber) {
			// Skip tables without valid month header
			continue;
		}

		// Parse each row: contains 3 day-value pairs per row
		const rows = $table.find('tr').toArray();

		for (const row of rows) {
			const $row = $(row);
			const cells = $row.find('th, td').toArray();

			// Process cells in pairs (day, value)
			for (let i = 0; i < cells.length; i += 2) {
				const dayCell = $(cells[i]);
				const valueCell = $(cells[i + 1]);

				if (!dayCell.length || !valueCell.length) continue;

				const dayText = dayCell.text().trim();
				const valueText = valueCell.text().trim();

				// Skip if not a valid day number
				const day = parseInt(dayText, 10);
				if (isNaN(day) || day < 1 || day > 31) continue;

				// Parse value
				const value = parseNumericValue(valueText, LOCALES.ES_CL);
				if (!isValidNumericValue(value)) continue;

				// Create timestamp for this date
				const timestamp = createUTCTimestamp(year, monthNumber, day);

				// Yield record
				yield {
					source_id: 'sii-uf',
					timestamp,
					value,
					metadata: {
						tipo: 'valor_diario',
						unidad: 'pesos_chilenos',
						fuente: 'sii'
					}
				};
			}
		}
	}
}
