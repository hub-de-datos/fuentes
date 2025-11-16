/**
 * HTTP & Web Scraping Utilities
 *
 * Funciones helper para descarga de páginas web y parsing de HTML
 */

import * as cheerio from 'cheerio';

// ============================================================================
// HTTP & WEB SCRAPING HELPERS
// ============================================================================

/**
 * Opciones para fetchWebPage
 */
export interface FetchOptions {
	/** Headers HTTP personalizados */
	headers?: Record<string, string>;
	/** Timeout en milisegundos (default: 30000) */
	timeout?: number;
	/** Método HTTP (default: 'GET') */
	method?: 'GET' | 'POST';
	/** Body para requests POST */
	body?: string;
}

/**
 * Descarga una página web con manejo robusto de errores
 *
 * @param url - URL a descargar
 * @param options - Opciones de configuración
 * @returns Contenido HTML/texto de la página
 * @throws Error si la respuesta no es exitosa o hay timeout
 *
 * @example
 * ```typescript
 * const html = await fetchWebPage('https://example.com');
 * const json = await fetchWebPage('https://api.example.com/data', {
 *   headers: { 'Accept': 'application/json' }
 * });
 * ```
 */
export async function fetchWebPage(
	url: string,
	options: FetchOptions = {}
): Promise<string> {
	const {
		headers = {},
		timeout = 30000,
		method = 'GET',
		body
	} = options;

	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), timeout);

	try {
		const response = await fetch(url, {
			method,
			headers,
			body,
			signal: controller.signal
		});

		if (!response.ok) {
			throw new Error(
				`HTTP error ${response.status} ${response.statusText} for URL: ${url}`
			);
		}

		return await response.text();
	} catch (error) {
		if (error instanceof Error && error.name === 'AbortError') {
			throw new Error(`Request timeout after ${timeout}ms for URL: ${url}`);
		}
		throw error;
	} finally {
		clearTimeout(timeoutId);
	}
}

/**
 * Busca una tabla HTML por selector CSS
 *
 * @param html - Contenido HTML
 * @param selector - Selector CSS de la tabla (ej: '#gr', '.data-table')
 * @returns Objeto cheerio de la tabla encontrada
 * @throws Error si no se encuentra la tabla
 *
 * @example
 * ```typescript
 * const table = findHTMLTable(html, '#gr');
 * const rows = table.find('tr');
 * ```
 */
export function findHTMLTable(html: string, selector: string): cheerio.Cheerio {
	const $ = cheerio.load(html);
	const table = $(selector);

	if (table.length === 0) {
		throw new Error(`Table not found with selector: ${selector}`);
	}

	return table;
}
