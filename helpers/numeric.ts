/**
 * Numeric Value Parsing & Validation Utilities
 *
 * Funciones helper para parsing y validación de valores numéricos con soporte de locales
 */

// ============================================================================
// NUMERIC VALUE PARSING & VALIDATION
// ============================================================================

/**
 * Configuración de locale para parseNumericValue
 */
export interface NumericLocale {
	/** Separador de decimales (ej: '.' o ',') */
	decimalSeparator: '.' | ',';
	/** Separador de miles (ej: ',' o '.' o ' ') */
	thousandsSeparator?: ',' | '.' | ' ' | '';
}

/**
 * Locales predefinidos comunes
 */
export const LOCALES = {
	/** Formato US/UK: 1,234.56 */
	EN_US: { decimalSeparator: '.', thousandsSeparator: ',' } as NumericLocale,
	/** Formato Chile/Europa: 1.234,56 */
	ES_CL: { decimalSeparator: ',', thousandsSeparator: '.' } as NumericLocale,
	/** Sin separador de miles: 1234,56 */
	ES_CL_SIMPLE: { decimalSeparator: ',', thousandsSeparator: '' } as NumericLocale,
} as const;

/**
 * Convierte un string a número manejando diferentes formatos locales
 *
 * @param value - Valor como string (puede tener separadores de miles y decimales)
 * @param locale - Configuración de locale (default: ES_CL_SIMPLE para Chile)
 * @returns Número parseado o NaN si es inválido
 *
 * @example
 * ```typescript
 * parseNumericValue('1.234,56', LOCALES.ES_CL) // => 1234.56
 * parseNumericValue('1,234.56', LOCALES.EN_US) // => 1234.56
 * parseNumericValue('3,5') // => 3.5 (default ES_CL_SIMPLE)
 * parseNumericValue('-0,5') // => -0.5
 * ```
 */
export function parseNumericValue(
	value: string | null | undefined,
	locale: NumericLocale = LOCALES.ES_CL_SIMPLE
): number {
	if (!value || typeof value !== 'string') {
		return NaN;
	}

	let cleaned = value.trim();

	// Remover separadores de miles si están configurados
	if (locale.thousandsSeparator) {
		cleaned = cleaned.replace(
			new RegExp(`\\${locale.thousandsSeparator}`, 'g'),
			''
		);
	}

	// Convertir separador decimal a punto
	if (locale.decimalSeparator === ',') {
		cleaned = cleaned.replace(',', '.');
	}

	return parseFloat(cleaned);
}

/**
 * Valida si un valor es numérico y finito
 *
 * @param value - Valor a validar (string, number, o cualquier tipo)
 * @param locale - Configuración de locale para parsing de strings
 * @returns true si es un número válido y finito
 *
 * @example
 * ```typescript
 * isValidNumericValue('3,5') // => true
 * isValidNumericValue('') // => false
 * isValidNumericValue(null) // => false
 * isValidNumericValue(3.14) // => true
 * isValidNumericValue(NaN) // => false
 * isValidNumericValue(Infinity) // => false
 * ```
 */
export function isValidNumericValue(
	value: any,
	locale: NumericLocale = LOCALES.ES_CL_SIMPLE
): boolean {
	if (value === null || value === undefined) {
		return false;
	}

	let numValue: number;

	if (typeof value === 'string') {
		if (value.trim() === '') {
			return false;
		}
		numValue = parseNumericValue(value, locale);
	} else if (typeof value === 'number') {
		numValue = value;
	} else {
		return false;
	}

	return !isNaN(numValue) && isFinite(numValue);
}
