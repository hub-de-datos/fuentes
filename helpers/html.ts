import * as cheerio from 'cheerio';

/**
 * Parses HTML and finds a table element by CSS selector
 *
 * @param html - HTML content to parse
 * @param tableSelector - CSS selector for the table element
 * @returns Cheerio object representing the table
 * @throws Error if table is not found
 */
function parseHtmlTable(html: string, tableSelector: string): cheerio.Cheerio {
	const $ = cheerio.load(html);
	const table = $(tableSelector);

	if (table.length === 0) {
		throw new Error(`No se encontró la tabla (selector="${tableSelector}") en el HTML`);
	}

	return table;
}

/**
 * Extracts header text values from a table
 *
 * @param html - HTML content to parse
 * @param tableSelector - CSS selector for the table element
 * @param headerRowSelector - CSS selector for header row (default: 'tr:first')
 * @param cellSelector - CSS selector for header cells (default: 'td')
 * @returns Array of header text values (trimmed)
 */
export function extractTableHeaders(
	html: string,
	tableSelector: string,
	headerRowSelector: string = 'tr:first',
	cellSelector: string = 'td'
): string[] {
	const table = parseHtmlTable(html, tableSelector);
	const $ = cheerio.load(html);
	const headerRow = table.find(headerRowSelector);
	const headers: string[] = [];

	headerRow.find(cellSelector).each((index, element) => {
		const text = $(element).text().trim();
		headers.push(text);
	});

	return headers;
}

/**
 * Represents a row of table data
 */
export interface TableRow {
	cells: string[];
}

/**
 * Extracts all rows from a table (excluding header row by default)
 *
 * @param html - HTML content to parse
 * @param tableSelector - CSS selector for the table element
 * @param rowSelector - CSS selector for rows (default: 'tr')
 * @param skipRows - Number of rows to skip from the beginning (default: 1 to skip header)
 * @param cellSelector - CSS selector for cells (default: 'td')
 * @returns Array of TableRow objects containing cell text values
 * @throws Error if table has insufficient rows
 */
export function extractTableRows(
	html: string,
	tableSelector: string,
	rowSelector: string = 'tr',
	skipRows: number = 1,
	cellSelector: string = 'td'
): TableRow[] {
	const table = parseHtmlTable(html, tableSelector);
	const $ = cheerio.load(html);
	const rows = table.find(rowSelector);

	if (rows.length < skipRows + 1) {
		throw new Error('La tabla no tiene suficientes filas');
	}

	const tableRows: TableRow[] = [];

	for (let i = skipRows; i < rows.length; i++) {
		const row = $(rows[i]);
		const cells = row.find(cellSelector);

		if (cells.length === 0) {
			continue;
		}

		const cellValues: string[] = [];
		cells.each((index, element) => {
			const text = $(element).text().trim();
			cellValues.push(text);
		});

		tableRows.push({ cells: cellValues });
	}

	return tableRows;
}

/**
 * Extracts both headers and rows from an HTML table in a single operation
 *
 * @param html - HTML content to parse
 * @param tableSelector - CSS selector for the table element
 * @param options - Optional configuration
 * @returns Object containing headers array and rows array
 */
export function extractTableData(
	html: string,
	tableSelector: string,
	options: {
		headerRowSelector?: string;
		rowSelector?: string;
		skipRows?: number;
		cellSelector?: string;
		headerCellSelector?: string;
	} = {}
): { headers: string[]; rows: TableRow[] } {
	const {
		headerRowSelector = 'tr:first',
		rowSelector = 'tr',
		skipRows = 1,
		cellSelector = 'td',
		headerCellSelector = 'td'
	} = options;

	const headers = extractTableHeaders(html, tableSelector, headerRowSelector, headerCellSelector);
	const rows = extractTableRows(html, tableSelector, rowSelector, skipRows, cellSelector);

	return { headers, rows };
}
