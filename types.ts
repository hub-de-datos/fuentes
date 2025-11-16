/**
 * Tipos y interfaces compartidas para collectors del Hub de Datos
 *
 * Este archivo contiene las definiciones de tipos comunes utilizadas
 * por todos los collectors del proyecto.
 */

/**
 * Opciones para ejecutar un collector
 *
 * Permite pasar parámetros opcionales a la función collect() para
 * optimizar la recolección de datos (ej: fetching incremental).
 *
 * @example
 * ```typescript
 * const options: CollectorOptions = {
 *   lastDate: new Date('2024-01-01T00:00:00Z')
 * };
 * for await (const record of collect(options)) {
 *   console.log(record);
 * }
 * ```
 */
export interface CollectorOptions {
	/**
	 * Última fecha para la cual hay datos en la base de datos
	 *
	 * Permite a los collectors implementar fetching incremental,
	 * obteniendo solo datos más recientes que esta fecha.
	 *
	 * Si no se proporciona, el collector debe obtener todos los datos disponibles.
	 */
	lastDate?: Date;
}

/**
 * Función collector que genera registros de datos
 *
 * Los collectors son async generators que producen CollectorRecords.
 * Pueden aceptar opciones para optimizar la recolección (ej: fetching incremental).
 */
export type CollectorFunction = (options?: CollectorOptions) => AsyncGenerator<CollectorRecord>;

/**
 * Registro de datos de un collector
 *
 * Representa un único punto de datos en una serie temporal que será
 * almacenado en la tabla time_series_data de la base de datos.
 *
 * @example
 * ```typescript
 * const record: CollectorRecord = {
 *   source_id: 'banco-central-ipc',
 *   timestamp: new Date('2024-01-01T00:00:00Z'),
 *   value: 0.5,
 *   metadata: {
 *     tipo: 'variacion_mensual',
 *     fuente: 'indicadores_diarios_bcentral'
 *   }
 * };
 * ```
 */
export interface CollectorRecord {
	/**
	 * Identificador único de la fuente de datos
	 *
	 * Formato recomendado: [institucion]-[metrica]
	 * Ejemplos: 'banco-central-ipc', 'ine-desempleo', 'minsal-camas-uci'
	 */
	source_id: string;

	/**
	 * Marca temporal del dato en UTC
	 *
	 * Debe representar el momento al que corresponde el dato, no cuando fue recolectado.
	 * Usar Date.UTC() para crear timestamps consistentes.
	 */
	timestamp: Date;

	/**
	 * Valor numérico del indicador
	 *
	 * Puede ser cualquier número válido (entero o decimal, positivo o negativo).
	 * Debe ser finite (no Infinity, no NaN).
	 */
	value: number;

	/**
	 * Metadatos adicionales opcionales
	 *
	 * Información complementaria para filtrado y contextualización:
	 * - región: Región geográfica (ej: 'nacional', 'metropolitana')
	 * - categoría: Clasificación del dato (ej: 'alimentos', 'transporte')
	 * - tipo: Tipo de medición (ej: 'variacion_mensual', 'valor_absoluto')
	 * - fuente: Origen específico del dato
	 *
	 * @example
	 * ```typescript
	 * metadata: {
	 *   region: 'metropolitana',
	 *   categoria: 'alimentos',
	 *   tipo: 'variacion_mensual'
	 * }
	 * ```
	 */
	metadata?: Record<string, any>;
}

/**
 * Valida que un registro cumpla con la estructura CollectorRecord
 *
 * @param record - El registro a validar
 * @returns Array de errores encontrados (vacío si no hay errores)
 *
 * @example
 * ```typescript
 * const errors = validateCollectorRecord(record);
 * if (errors.length > 0) {
 *   console.error('Errores de validación:', errors);
 * }
 * ```
 */
export function validateCollectorRecord(record: any): string[] {
	const errors: string[] = [];

	// Validar que record sea un objeto
	if (typeof record !== 'object' || record === null) {
		errors.push('Record must be an object');
		return errors;
	}

	// Validar source_id
	if (typeof record.source_id !== 'string') {
		errors.push('source_id must be a string');
	} else if (record.source_id.trim().length === 0) {
		errors.push('source_id cannot be empty');
	}

	// Validar timestamp
	if (!(record.timestamp instanceof Date)) {
		errors.push('timestamp must be a Date object');
	} else if (isNaN(record.timestamp.getTime())) {
		errors.push('timestamp is an invalid Date');
	}

	// Validar value
	if (typeof record.value !== 'number') {
		errors.push('value must be a number');
	} else if (!isFinite(record.value)) {
		errors.push('value must be finite (not NaN or Infinity)');
	}

	// Validar metadata (opcional)
	if (record.metadata !== undefined) {
		if (typeof record.metadata !== 'object' || record.metadata === null || Array.isArray(record.metadata)) {
			errors.push('metadata must be an object (if provided)');
		}
	}

	return errors;
}
