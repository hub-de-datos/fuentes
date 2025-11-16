/**
 * General Validation Utilities
 *
 * Funciones helper para validación de valores
 */

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Valida rango de valores
 *
 * @param value - Valor a validar
 * @param min - Valor mínimo (inclusive)
 * @param max - Valor máximo (inclusive)
 * @returns true si el valor está en el rango
 *
 * @example
 * ```typescript
 * isInRange(50, 0, 100) // => true
 * isInRange(150, 0, 100) // => false
 * ```
 */
export function isInRange(value: number, min: number, max: number): boolean {
	return !isNaN(value) && isFinite(value) && value >= min && value <= max;
}

/**
 * Valida que un string no esté vacío
 *
 * @param value - Valor a validar
 * @returns true si es un string no vacío
 *
 * @example
 * ```typescript
 * isNonEmptyString('hello') // => true
 * isNonEmptyString('') // => false
 * isNonEmptyString('  ') // => false
 * isNonEmptyString(null) // => false
 * ```
 */
export function isNonEmptyString(value: any): value is string {
	return typeof value === 'string' && value.trim().length > 0;
}
