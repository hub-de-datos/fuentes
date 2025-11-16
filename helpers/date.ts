/**
 * Date, Timestamp & Month Mapping Utilities
 *
 * Funciones helper para manejo de fechas, timestamps y mapeo de nombres de meses
 */

// ============================================================================
// DATE & TIMESTAMP HELPERS
// ============================================================================

/**
 * Crea un timestamp UTC para una fecha dada
 *
 * @param year - Año (ej: 2024)
 * @param month - Mes (1-12)
 * @param day - Día del mes (1-31), default: 1
 * @param hour - Hora (0-23), default: 0
 * @param minute - Minuto (0-59), default: 0
 * @param second - Segundo (0-59), default: 0
 * @returns Date en UTC
 *
 * @example
 * ```typescript
 * createUTCTimestamp(2024, 1) // => 2024-01-01T00:00:00Z
 * createUTCTimestamp(2024, 3, 15) // => 2024-03-15T00:00:00Z
 * createUTCTimestamp(2024, 12, 31, 23, 59, 59) // => 2024-12-31T23:59:59Z
 * ```
 */
export function createUTCTimestamp(
	year: number,
	month: number,
	day: number = 1,
	hour: number = 0,
	minute: number = 0,
	second: number = 0
): Date {
	return new Date(Date.UTC(year, month - 1, day, hour, minute, second));
}

/**
 * Validación de año razonable
 *
 * @param year - Año a validar
 * @param minYear - Año mínimo permitido (default: 1900)
 * @param maxYear - Año máximo permitido (default: año actual + 10)
 * @returns true si el año está en el rango válido
 *
 * @example
 * ```typescript
 * isValidYear(2024) // => true
 * isValidYear(1850) // => false
 * isValidYear(2100) // => true (dentro de +10 años del futuro)
 * ```
 */
export function isValidYear(
	year: number,
	minYear: number = 1900,
	maxYear: number = new Date().getFullYear() + 10
): boolean {
	return !isNaN(year) && year >= minYear && year <= maxYear;
}

// ============================================================================
// MONTH MAPPING HELPERS
// ============================================================================

/**
 * Mapa de nombres de meses en español (abreviados) a número
 */
export const SPANISH_MONTHS_SHORT: Record<string, number> = {
	'Ene': 1, 'Feb': 2, 'Mar': 3, 'Abr': 4,
	'May': 5, 'Jun': 6, 'Jul': 7, 'Ago': 8,
	'Sep': 9, 'Oct': 10, 'Nov': 11, 'Dic': 12
};

/**
 * Mapa de nombres de meses en español (completos) a número
 */
export const SPANISH_MONTHS_FULL: Record<string, number> = {
	'Enero': 1, 'Febrero': 2, 'Marzo': 3, 'Abril': 4,
	'Mayo': 5, 'Junio': 6, 'Julio': 7, 'Agosto': 8,
	'Septiembre': 9, 'Octubre': 10, 'Noviembre': 11, 'Diciembre': 12
};

/**
 * Mapa de nombres de meses en inglés (abreviados) a número
 */
export const ENGLISH_MONTHS_SHORT: Record<string, number> = {
	'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4,
	'May': 5, 'Jun': 6, 'Jul': 7, 'Aug': 8,
	'Sep': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12
};

/**
 * Convierte nombre de mes a número (1-12)
 *
 * @param monthName - Nombre del mes (español o inglés, abreviado o completo)
 * @param monthMap - Mapa personalizado de meses (opcional)
 * @returns Número de mes (1-12) o undefined si no se encuentra
 *
 * @example
 * ```typescript
 * parseMonthName('Ene') // => 1
 * parseMonthName('Enero') // => 1
 * parseMonthName('Jan') // => 1
 * parseMonthName('Invalid') // => undefined
 * ```
 */
export function parseMonthName(
	monthName: string,
	monthMap?: Record<string, number>
): number | undefined {
	const name = monthName.trim();

	// Si se proporciona un mapa personalizado, usarlo primero
	if (monthMap && name in monthMap) {
		return monthMap[name];
	}

	// Probar con mapas predefinidos
	return SPANISH_MONTHS_SHORT[name]
		?? SPANISH_MONTHS_FULL[name]
		?? ENGLISH_MONTHS_SHORT[name];
}
