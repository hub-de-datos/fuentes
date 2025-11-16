#!/usr/bin/env node

/**
 * Script de Prueba de Collectors
 *
 * Ejecuta un collector específico en modo de prueba sin escribir en la base de datos.
 * Valida el formato de salida y muestra métricas completas.
 *
 * Uso: npm run test:collector <ruta-del-collector>
 * Ejemplo: npm run test:collector banco-central/ipc
 */

import { performance } from 'perf_hooks';
import * as path from 'path';
import { CollectorRecord, validateCollectorRecord } from '../types';

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

function log(message: string, color?: keyof typeof colors) {
  const colorCode = color ? colors[color] : '';
  console.log(`${colorCode}${message}${colors.reset}`);
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function formatNumber(num: number): string {
  return num.toLocaleString('es-CL');
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

interface ValidationError {
  index: number;
  record: any;
  errors: string[];
}

interface TestResults {
  records: CollectorRecord[];
  validationErrors: ValidationError[];
  duration: number;
  memoryUsed: number;
}

async function testCollector(collectorPath: string): Promise<TestResults> {
  const startTime = performance.now();
  const startMemory = process.memoryUsage().heapUsed;

  // Resolve collector module path
  const collectorModulePath = path.resolve(process.cwd(), collectorPath, 'collector.ts');

  log(`\n${'='.repeat(70)}`, 'cyan');
  log(`Probando Collector: ${collectorPath}`, 'bright');
  log(`${'='.repeat(70)}\n`, 'cyan');

  // Import collector
  let collector: any;
  try {
    collector = await import(collectorModulePath);
  } catch (error) {
    throw new Error(`Error al importar collector: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (typeof collector.collect !== 'function') {
    throw new Error('El collector debe exportar una función "collect"');
  }

  // Execute collector
  log('⚡ Ejecutando collector...', 'blue');
  const records: CollectorRecord[] = [];
  const validationErrors: ValidationError[] = [];

  try {
    let index = 0;
    for await (const record of collector.collect()) {
      // Validate record
      const errors = validateCollectorRecord(record);
      if (errors.length > 0) {
        validationErrors.push({ index, record, errors });
      }

      records.push(record);
      index++;

      // Show progress for long-running collectors
      if (index % 100 === 0) {
        process.stdout.write(`\r  Procesados ${index} registros...`);
      }
    }
    if (records.length >= 100) {
      process.stdout.write('\n');
    }
    log(`✓ Recolectados ${records.length} registros`, 'green');
  } catch (error) {
    log(`\n⚠️  Error de ejecución del collector:`, 'yellow');
    if (error instanceof Error) {
      log(`  ${error.message}`, 'red');
      if (error.stack) {
        log('\nStack trace:', 'gray');
        console.error(error.stack);
      }
    } else {
      log(`  ${String(error)}`, 'red');
    }
    throw new Error(`Falló la ejecución del collector: ${error instanceof Error ? error.message : String(error)}`);
  }

  const endTime = performance.now();
  const endMemory = process.memoryUsage().heapUsed;

  return {
    records,
    validationErrors,
    duration: endTime - startTime,
    memoryUsed: endMemory - startMemory,
  };
}

function displayResults(results: TestResults): void {
  const { records, validationErrors, duration, memoryUsed } = results;

  // Summary Statistics
  log('\n📊 Estadísticas Resumen', 'bright');
  log('─'.repeat(70), 'gray');

  if (records.length === 0) {
    log('❌ ¡No se recolectaron registros!', 'red');
    return;
  }

  const uniqueSources = new Set(records.map(r => r.source_id));
  const timestamps = records.map(r => r.timestamp).sort((a, b) => a.getTime() - b.getTime());
  const values = records.map(r => r.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const avgValue = values.reduce((sum, v) => sum + v, 0) / values.length;

  console.log(`  Total registros:      ${formatNumber(records.length)}`);
  console.log(`  Fuentes únicas:       ${uniqueSources.size}`);
  console.log(`  Rango de fechas:      ${formatDate(timestamps[0])} → ${formatDate(timestamps[timestamps.length - 1])}`);
  console.log(`  Rango de valores:     ${minValue.toFixed(2)} → ${maxValue.toFixed(2)}`);
  console.log(`  Valor promedio:       ${avgValue.toFixed(2)}`);

  // Sample Records
  log('\n📋 Registros de Muestra (primeros 5)', 'bright');
  log('─'.repeat(70), 'gray');

  const sampleSize = Math.min(5, records.length);
  for (let i = 0; i < sampleSize; i++) {
    const record = records[i];
    console.log(`\n  Registro ${i + 1}:`);
    console.log(`    source_id:  ${record.source_id}`);
    console.log(`    timestamp:  ${record.timestamp.toISOString()}`);
    console.log(`    value:      ${record.value}`);
    if (record.metadata && Object.keys(record.metadata).length > 0) {
      console.log(`    metadata:   ${JSON.stringify(record.metadata)}`);
    }
  }

  // Validation Errors
  if (validationErrors.length > 0) {
    log(`\n❌ Errores de Validación (${validationErrors.length} registros fallidos)`, 'red');
    log('─'.repeat(70), 'gray');

    const maxErrorsToShow = 10;
    const errorsToShow = validationErrors.slice(0, maxErrorsToShow);

    for (const { index, record, errors } of errorsToShow) {
      console.log(`\n  Registro ${index}:`);
      errors.forEach(error => log(`    • ${error}`, 'red'));
      console.log(`    Crudo: ${JSON.stringify(record)}`);
    }

    if (validationErrors.length > maxErrorsToShow) {
      log(`\n  ... y ${validationErrors.length - maxErrorsToShow} errores más`, 'gray');
    }
  } else {
    log('\n✅ Todos los registros pasaron la validación', 'green');
  }

  // Performance Metrics
  log('\n⚡ Métricas de Rendimiento', 'bright');
  log('─'.repeat(70), 'gray');
  console.log(`  Tiempo ejecución:     ${formatDuration(duration)}`);
  console.log(`  Registros/segundo:    ${formatNumber(Math.round(records.length / (duration / 1000)))}`);
  console.log(`  Memoria utilizada:    ${(memoryUsed / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Tiempo prom/registro: ${formatDuration(duration / records.length)}`);

  // Final Status
  log('\n' + '='.repeat(70), 'cyan');
  if (validationErrors.length === 0) {
    log('✅ PRUEBA EXITOSA - Todos los registros son válidos', 'green');
  } else {
    log(`⚠️  PRUEBA COMPLETADA con ${validationErrors.length} errores de validación`, 'yellow');
  }
  log('='.repeat(70) + '\n', 'cyan');
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    log('Error: Falta el argumento de ruta del collector', 'red');
    log('\nUso: npm run test:collector <ruta-del-collector>', 'yellow');
    log('Ejemplo: npm run test:collector banco-central/ipc\n', 'yellow');
    process.exit(1);
  }

  const collectorPath = args[0];

  try {
    const results = await testCollector(collectorPath);
    displayResults(results);

    // Exit with error code if there were validation errors
    if (results.validationErrors.length > 0) {
      process.exit(1);
    }
  } catch (error) {
    log(`\n❌ Prueba fallida: ${error instanceof Error ? error.message : String(error)}`, 'red');
    if (error instanceof Error && error.stack) {
      log('\nStack trace:', 'gray');
      log(error.stack, 'gray');
    }
    process.exit(1);
  }
}

main();
