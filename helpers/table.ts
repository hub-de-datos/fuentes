import { CollectorRecord } from '../types';
import { TableRow } from './html';
import { isValidYear, parseMonthName, createUTCTimestamp } from './date';
import { isValidNumericValue, parseNumericValue, NumericLocale } from './numeric';

/**
 * Represents a validated row with its year value
 */
export interface YearRow {
	year: number;
	cells: string[];
}

/**
 * Represents a monthly data point
 */
export interface MonthlyDataPoint {
	year: number;
	month: number;
	value: string;
}

/**
 * Represents a daily data point
 */
export interface DailyDataPoint {
	year: number;
	month: number;
	day: number;
	value: string;
}

/**
 * Generator that parses and validates year from the first column of table rows
 *
 * @param rows - Array of table rows to process
 * @param minYear - Minimum valid year (default: 1900)
 * @param maxYear - Maximum valid year (default: 2100)
 * @yields YearRow objects for rows with valid years
 */
export function* parseValidYearRows(
	rows: TableRow[],
	minYear: number = 1900,
	maxYear: number = 2100
): Generator<YearRow> {
	for (const row of rows) {
		if (row.cells.length === 0) {
			continue;
		}

		const yearText = row.cells[0];
		const year = parseInt(yearText, 10);

		if (isValidYear(year, minYear, maxYear)) {
			yield { year, cells: row.cells };
		}
	}
}

/**
 * Generator that expands year rows into monthly data points by parsing header columns
 *
 * @param yearRows - Iterable of validated year rows
 * @param headers - Column headers (first is year, rest are month names)
 * @param monthNameMap - Mapping from month names to numbers
 * @yields MonthlyDataPoint objects for valid month values
 */
export function* expandMonthlyColumns(
	yearRows: Iterable<YearRow>,
	headers: string[],
	monthNameMap: Record<string, number>
): Generator<MonthlyDataPoint> {
	for (const { year, cells } of yearRows) {
		// Start from index 1 to skip the year column
		for (let j = 1; j < cells.length && j < headers.length; j++) {
			const monthName = headers[j];
			const monthValue = cells[j];

			if (!isValidNumericValue(monthValue)) {
				continue;
			}

			const monthNumber = parseMonthName(monthName, monthNameMap);

			if (!monthNumber) {
				continue;
			}

			yield { year, month: monthNumber, value: monthValue };
		}
	}
}

/**
 * Generator that expands rows with daily data into daily data points
 *
 * For tables where rows represent days (1-31) and columns represent months,
 * this function parses the day from the first column and creates a data point
 * for each month column with valid data.
 *
 * @param rows - Table rows where first column is day number
 * @param year - The year these daily values belong to
 * @param headers - Column headers (first is day, rest are month names)
 * @param monthNameMap - Mapping from month names to numbers
 * @yields DailyDataPoint objects for valid daily values
 */
export function* expandDailyColumns(
	rows: TableRow[],
	year: number,
	headers: string[],
	monthNameMap: Record<string, number>
): Generator<DailyDataPoint> {
	for (const row of rows) {
		if (row.cells.length === 0) {
			continue;
		}

		// Parse day from first column
		const dayText = row.cells[0];
		const day = parseInt(dayText, 10);

		// Validate day (1-31)
		if (isNaN(day) || day < 1 || day > 31) {
			continue;
		}

		// Start from index 1 to skip the day column
		for (let j = 1; j < row.cells.length && j < headers.length; j++) {
			const monthName = headers[j];
			const cellValue = row.cells[j];

			if (!isValidNumericValue(cellValue)) {
				continue;
			}

			const monthNumber = parseMonthName(monthName, monthNameMap);

			if (!monthNumber) {
				continue;
			}

			yield { year, month: monthNumber, day, value: cellValue };
		}
	}
}

/**
 * Generator that transforms monthly data points into standardized CollectorRecord format
 *
 * @param monthlyData - Iterable of monthly data points
 * @param sourceId - Identifier for the data source
 * @param metadata - Metadata object to attach to each record
 * @param locale - Optional locale for number parsing (default: ES_CL_SIMPLE)
 * @yields CollectorRecord objects ready for database insertion
 */
export function* toTimeSeriesRecords(
	monthlyData: Iterable<MonthlyDataPoint>,
	sourceId: string,
	metadata: Record<string, any>,
	locale?: NumericLocale
): Generator<CollectorRecord> {
	for (const { year, month, value } of monthlyData) {
		yield {
			source_id: sourceId,
			timestamp: createUTCTimestamp(year, month),
			value: parseNumericValue(value, locale),
			metadata
		};
	}
}

/**
 * Generator that transforms daily data points into standardized CollectorRecord format
 *
 * @param dailyData - Iterable of daily data points
 * @param sourceId - Identifier for the data source
 * @param metadata - Metadata object to attach to each record
 * @param locale - Optional locale for number parsing (default: ES_CL_SIMPLE)
 * @yields CollectorRecord objects ready for database insertion
 */
export function* toDailyTimeSeriesRecords(
	dailyData: Iterable<DailyDataPoint>,
	sourceId: string,
	metadata: Record<string, any>,
	locale?: NumericLocale
): Generator<CollectorRecord> {
	for (const { year, month, day, value } of dailyData) {
		yield {
			source_id: sourceId,
			timestamp: createUTCTimestamp(year, month, day),
			value: parseNumericValue(value, locale),
			metadata
		};
	}
}
