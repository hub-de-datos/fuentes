# Hub de Datos - Fuentes de Datos

Este repositorio contiene las definiciones de las fuentes de datos del Hub de Datos, una plataforma colaborativa para agregar, organizar y visualizar datos públicos de series temporales de Chile.

## ¿Qué es una Fuente de Datos?

Una **fuente de datos** es cualquier origen de información pública que proporciona datos estadísticos sobre Chile en formato de series temporales. Ejemplos incluyen:

- Tasas de desempleo del INE
- Indicadores económicos del Banco Central
- Datos meteorológicos de la DMC
- Estadísticas de salud del MINSAL
- Datos educacionales del MINEDUC

Cada fuente de datos tiene asociado un **collector** (recolector), que es una función automatizada que:

1. Obtiene datos de la fuente externa (APIs, scraping web, archivos CSV)
2. Transforma los datos a un formato estandarizado
3. Es ejecutado por un motor según un calendario programado

## Estructura de una Definición de Fuente

Cada fuente de datos se define en su propio directorio dentro de este repositorio. Cada fuente contiene **tres archivos**:

- **README.md**: Documentación legible para humanos sobre la fuente
- **metadata.json**: Metadatos estructurados para el sistema
- **collector.ts**: Código del collector que obtiene y transforma los datos

La estructura recomendada es:

```
fuentes/
├── README.md (este archivo)
├── types.ts (tipos compartidos para todos los collectors)
├── ine/
│   ├── desempleo/
│   │   ├── README.md
│   │   ├── metadata.json
│   │   └── collector.ts
│   └── ipc/
│       ├── README.md
│       ├── metadata.json
│       └── collector.ts
├── banco-central/
│   ├── tpm/
│   │   ├── README.md
│   │   ├── metadata.json
│   │   └── collector.ts
│   └── tipo-cambio/
│       ├── README.md
│       ├── metadata.json
│       └── collector.ts
└── minsal/
    └── camas-uci/
        ├── README.md
        ├── metadata.json
        └── collector.ts
```

### Archivo README.md

El archivo README.md documenta la fuente de datos para contribuidores y usuarios. Debe contener la siguiente información en formato Markdown:

```markdown
# [Nombre de la Métrica]

## Descripción

Breve descripción de qué mide esta fuente de datos y por qué es relevante.

## Fuente Original

- **Organización**: [Nombre de la institución]
- **URL**: [Enlace a la fuente oficial]
- **Formato**: API REST / CSV / Web scraping / Excel
- **Licencia**: [Tipo de licencia de los datos]

## Especificaciones Técnicas

### ID de la Fuente
`[id-unico]` (ej: `ine-desempleo`, `bc-tpm`)

### Frecuencia de Actualización
- **Frecuencia de la fuente**: Mensual / Semanal / Diaria / Horaria
- **Calendario de actualización**: Cuándo se publican los nuevos datos

### Formato de Datos

**Campos principales:**
- `timestamp`: Fecha y hora del dato (TIMESTAMPTZ)
- `value`: Valor numérico del indicador
- `metadata`: JSON con información adicional (región, categoría, etc.)

**Ejemplo de metadata:**
```json
{
  "region": "Metropolitana",
  "categoria": "15-24 años",
  "genero": "total"
}
```

### Rango Histórico
- **Datos disponibles desde**: [Fecha]
- **Datos disponibles hasta**: Presente / [Fecha específica]

## Consideraciones de Calidad

- Confiabilidad de la fuente (oficial, histórica, bien mantenida)
- Posibles inconsistencias o problemas conocidos
- Cambios de metodología históricos
- Notas sobre interpretación de los datos

## Ejemplos de Datos

### Respuesta de la API Original
```json
[Ejemplo de respuesta de la fuente]
```

### Datos Transformados
```json
{
  "source_id": "ine-desempleo",
  "timestamp": "2025-01-01T00:00:00Z",
  "value": 8.5,
  "metadata": {
    "region": "Nacional",
    "trimestre": "SEP-OCT-NOV 2024"
  }
}
```

## Notas de Implementación

- Consideraciones especiales para el collector
- Límites de tasa (rate limits) si aplica
- Autenticación requerida (si aplica)
- Manejo de errores específicos
- Zona horaria (Chile: UTC-3 o UTC-4 según horario de verano)
```

### Archivo metadata.json

El archivo metadata.json contiene información estructurada sobre la fuente de datos que el sistema usa para configurar y ejecutar el collector. Debe incluir:

```json
{
  "id": "ine-desempleo",
  "name": "Tasa de Desempleo INE",
  "description": "Tasa de desocupación nacional y por región publicada trimestralmente por el Instituto Nacional de Estadísticas",
  "organization": "Instituto Nacional de Estadísticas (INE)",
  "source_url": "https://www.ine.gob.cl/estadisticas/sociales/mercado-laboral",
  "license": "Datos Abiertos INE",
  "update_frequency": "trimestral",
  "schedule": "monthly",
  "data_format": {
    "timestamp_field": "timestamp",
    "value_field": "value",
    "metadata_fields": ["region", "trimestre", "categoria"]
  },
  "historical_range": {
    "from": "2010-01-01",
    "to": "present"
  }
}
```

**Campos requeridos:**
- `id`: Identificador único (formato: `[institucion]-[metrica]`)
- `name`: Nombre descriptivo de la fuente
- `description`: Descripción breve de qué datos proporciona
- `organization`: Nombre de la institución fuente
- `source_url`: URL de la fuente oficial
- `license`: Tipo de licencia de los datos
- `update_frequency`: Frecuencia de actualización (`diaria`, `semanal`, `mensual`, `trimestral`, `anual`)
- `schedule`: Frecuencia de ejecución del collector (`daily`, `weekly`, `monthly`)

**Campos opcionales:**
- `data_format`: Especificación del formato de datos
- `historical_range`: Rango de datos históricos disponibles

### Archivo types.ts (Tipos Compartidos)

El archivo `fuentes/types.ts` contiene las definiciones de tipos TypeScript compartidas por todos los collectors. **No necesitas crear este archivo**, ya existe en la raíz del directorio fuentes.

Al implementar un collector, debes importar la interfaz `CollectorRecord` desde este archivo:

```typescript
import { CollectorRecord } from '../../types';
```

**Tipo principal: CollectorRecord**

```typescript
interface CollectorRecord {
  source_id: string;      // Identificador único de la fuente
  timestamp: Date;        // Marca temporal en UTC
  value: number;          // Valor numérico del indicador
  metadata?: Record<string, any>;  // Metadatos adicionales opcionales
}
```

Este tipo define el formato estándar que todos los collectors deben retornar. El sistema se encarga de almacenar estos registros en la base de datos.

### Archivo helpers.ts (Utilidades Compartidas)

El archivo `fuentes/helpers.ts` contiene funciones helper compartidas que simplifican tareas comunes en los collectors. **No necesitas crear este archivo**, ya existe en la raíz del directorio fuentes.

**IMPORTANTE: Los collectors NO deben usar `console.log` directamente.** El motor del sistema se encarga del logging. Los helpers están disponibles para simplificar el código.

#### Helpers Disponibles

**Web Scraping:**
```typescript
import { fetchWebPage } from '../../helpers';

// Descargar página web con manejo de errores y timeout
const html = await fetchWebPage('https://example.com');
```

**Parsing de Números:**
```typescript
import { parseNumericValue, isValidNumericValue, LOCALES } from '../../helpers';

// Parsear números en formato chileno (coma decimal)
const valor = parseNumericValue('3,5');  // => 3.5

// Validar valores numéricos
if (isValidNumericValue(texto)) {
  // El valor es un número válido y finito
}

// Formato con separadores de miles
const valor2 = parseNumericValue('1.234,56', LOCALES.ES_CL);  // => 1234.56
```

**Timestamps UTC:**
```typescript
import { createUTCTimestamp, isValidYear } from '../../helpers';

// Crear timestamp UTC consistente
const timestamp = createUTCTimestamp(2024, 3, 15);  // => 2024-03-15T00:00:00Z

// Validar años
if (isValidYear(year, 1900, 2100)) {
  // Año válido en el rango
}
```

**Meses en Español:**
```typescript
import { parseMonthName, SPANISH_MONTHS_SHORT } from '../../helpers';

// Convertir nombre de mes a número
const mes = parseMonthName('Ene');  // => 1
const mes2 = parseMonthName('Enero');  // => 1

// Usar mapa directamente
const mes3 = SPANISH_MONTHS_SHORT['Mar'];  // => 3
```

**Validación:**
```typescript
import { isInRange, isNonEmptyString } from '../../helpers';

// Validar rango de valores
if (isInRange(porcentaje, 0, 100)) {
  // Valor está entre 0 y 100
}

// Validar strings no vacíos
if (isNonEmptyString(texto)) {
  // texto es un string con contenido
}
```

#### Ejemplo de Collector con Helpers

```typescript
import { CollectorRecord } from '../../types';
import {
  fetchWebPage,
  parseNumericValue,
  isValidNumericValue,
  createUTCTimestamp
} from '../../helpers';

export async function* collect(): AsyncGenerator<CollectorRecord> {
  // Descargar datos
  const html = await fetchWebPage('https://example.com/data');

  // Parsear y transformar
  const data = parseData(html);

  for (const item of data) {
    if (isValidNumericValue(item.valor)) {
      yield {
        source_id: 'ejemplo-metrica',
        timestamp: createUTCTimestamp(item.año, item.mes),
        value: parseNumericValue(item.valor),
        metadata: { categoria: item.categoria }
      };
    }
  }
}
```

Ver el código de `banco-central/ipc/collector.ts` para un ejemplo completo de uso de helpers.

## Cómo Crear una Nueva Fuente de Datos

### Paso 1: Definir la Fuente

1. **Identifica una fuente de datos pública relevante** sobre Chile
   - Debe ser oficial o de alta confiabilidad
   - Debe proporcionar datos actualizados regularmente
   - Debe ser accesible públicamente (sin costos de licencia)

2. **Crea el directorio de la fuente** en este repositorio
   - Organiza por institución: `fuentes/[institucion]/[metrica]/`
   - Ejemplo: `fuentes/ine/desempleo/`

3. **Crea el archivo README.md**
   - Usa el formato descrito arriba para documentar la fuente
   - Incluye descripción, fuente original, especificaciones técnicas
   - Agrega ejemplos de datos y consideraciones de calidad

4. **Crea el archivo metadata.json**
   - Incluye todos los campos requeridos (id, name, description, etc.)
   - Define el schedule de actualización (daily, weekly, monthly)
   - Especifica el rango histórico de datos disponibles

5. **Investiga los detalles técnicos**
   - ¿Cómo se accede a los datos? (API, descarga CSV, etc.)
   - ¿Qué formato tienen los datos originales?
   - ¿Con qué frecuencia se actualizan?
   - ¿Hay documentación técnica disponible?

### Paso 2: Implementar el Collector (Opcional)

Si tienes conocimientos técnicos, puedes implementar el collector tú mismo:

1. **Crea el archivo collector.ts** en el directorio de la fuente
   - Ubicación: `fuentes/[institucion]/[metrica]/collector.ts`
   - Ejemplo: `fuentes/ine/desempleo/collector.ts`

2. **Implementa la función collector**
   ```typescript
   import { CollectorRecord } from '../../types';
   import {
     fetchWebPage,
     parseNumericValue,
     isValidNumericValue
   } from '../../helpers';

   /**
    * Collector que obtiene y transforma datos de la fuente externa.
    * Retorna un async iterator para eficiencia de memoria.
    */
   export async function* collect(): AsyncGenerator<CollectorRecord> {
     // 1. Obtener datos de la fuente externa
     const response = await fetchWebPage('https://api.example.com/data');
     const data = JSON.parse(response);

     // 2. Transformar y yield cada registro
     for (const item of data.items) {
       // Validar datos
       if (!isValidNumericValue(item.valor)) {
         continue; // Saltar registros inválidos
       }

       // Transformar a formato estándar
       yield {
         source_id: 'ine-desempleo',
         timestamp: new Date(item.fecha),
         value: parseNumericValue(item.valor),
         metadata: {
           region: item.region,
           categoria: item.categoria
         }
       };
     }
   }
   ```

3. **Escribe tests** en el mismo directorio
   - Ubicación: `fuentes/[institucion]/[metrica]/collector.test.ts`
   - Prueba la obtención de datos (con mocks)
   - Prueba la transformación de datos
   - Prueba el manejo de errores
   - Objetivo: >80% de cobertura

> **Nota**: El sistema se encargará de ejecutar tu collector según el schedule definido en metadata.json y almacenar los datos retornados en la base de datos.

### Paso 3: Enviar Pull Request

1. **Fork el repositorio** en GitHub

2. **Crea una rama** para tu contribución
   ```bash
   git checkout -b fuente/ine-desempleo
   ```

3. **Commit tus cambios**
   ```bash
   git add fuentes/ine/desempleo/README.md
   git add fuentes/ine/desempleo/metadata.json
   git add fuentes/ine/desempleo/collector.ts  # si implementaste el collector
   git add fuentes/ine/desempleo/collector.test.ts  # si agregaste tests
   git commit -m "Agregar fuente: Tasa de Desempleo INE"
   ```

4. **Push a tu fork**
   ```bash
   git push origin fuente/ine-desempleo
   ```

5. **Crea el Pull Request** en GitHub con:
   - **Título claro**: "Agregar fuente: Tasa de Desempleo INE"
   - **Descripción detallada** que incluya:
     - Qué datos proporciona la fuente
     - Por qué es relevante para el Hub de Datos
     - Enlace a la fuente oficial
     - Capturas de pantalla o ejemplos de datos (si aplica)
   - **Checklist de contribución**:
     - [ ] README.md completo en el directorio de la fuente
     - [ ] metadata.json con todos los campos requeridos
     - [ ] Collector implementado (si aplica)
     - [ ] Tests escritos con >80% cobertura (si aplica)
     - [ ] Datos de ejemplo incluidos en README.md
     - [ ] Sin credenciales o secretos en el código

## Proceso de Revisión

Los Pull Requests son revisados por los mantenedores del proyecto considerando:

1. **Relevancia**: ¿Los datos son útiles para entender Chile?
2. **Calidad**: ¿La fuente es confiable y oficial?
3. **Completitud**: ¿La definición incluye toda la información necesaria?
4. **Código** (si aplica):
   - Calidad del código
   - Cobertura de tests
   - Manejo de errores
   - Idempotencia del collector
   - Seguridad (no inyección SQL, validación de datos)

5. **Documentación**: ¿Está bien documentado para futuros contribuidores?

### Tiempos de Revisión

- Definiciones de fuentes (sin código): 3-5 días hábiles
- Contribuciones con código completo: 1-2 semanas

Los mantenedores pueden solicitar cambios o aclaraciones. Una vez aprobado, el PR será fusionado y la fuente será desplegada en producción.

## Contribuciones Sin Código

**¡No necesitas ser programador para contribuir!**

Si identificas una fuente de datos valiosa pero no puedes implementar el collector:

1. Crea solo el archivo de definición siguiendo el formato
2. Incluye toda la información técnica que puedas recopilar
3. Envía el PR con la etiqueta `[solo-definicion]`
4. La comunidad o los mantenedores pueden implementar el collector posteriormente

Estas definiciones son valiosas porque:
- Documentan fuentes de datos conocidas
- Facilitan que otros implementen los collectors
- Ayudan a priorizar qué fuentes agregar primero

## Principios del Proyecto

- **Datos Abiertos**: Todo el código es open source, todos los datos son públicos
- **Calidad**: Priorizamos fuentes oficiales y confiables
- **Colaboración**: Aceptamos contribuciones de la comunidad vía GitHub
- **Neutralidad**: Presentamos datos objetivamente, sin agenda política
- **Automatización**: Los datos se actualizan automáticamente

## Mejores Prácticas para Collectors

Si implementas un collector, sigue estas prácticas:

### Usar Helpers Compartidos
```typescript
import {
  fetchWebPage,
  parseNumericValue,
  isValidNumericValue,
  createUTCTimestamp
} from '../../helpers';

// Usa helpers en lugar de reimplementar funcionalidad común
const html = await fetchWebPage(url);
const valor = parseNumericValue(texto);
const timestamp = createUTCTimestamp(año, mes);
```

### NO Usar console.log Directamente
**IMPORTANTE:** Los collectors NO deben usar `console.log`, `console.error`, o `console.warn`. El motor del sistema se encarga del logging automáticamente.

```typescript
// ❌ NO HACER
console.log('Obteniendo datos...');
console.error('Error:', error);

// ✅ HACER
// Simplemente lanzar errores, el motor los capturará y logueará
throw new Error('No se pudieron obtener datos');
```

### Manejo de Errores
```typescript
// Lanzar errores para que el motor los capture
export async function* collect(): AsyncGenerator<CollectorRecord> {
  // Si algo falla, lanzar el error
  const html = await fetchWebPage(url); // Lanza automáticamente si falla

  // El motor capturará y logueará el error
}
```

### Validación de Datos
```typescript
import { isValidNumericValue, isInRange } from '../../helpers';

// Validar antes de yield
if (!isValidNumericValue(value)) {
  continue; // Saltar registro inválido silenciosamente
}

// Validar rangos si aplica
if (!isInRange(porcentaje, 0, 100)) {
  continue;
}
```

### Zona Horaria
```typescript
import { createUTCTimestamp } from '../../helpers';

// Chile: UTC-3 (invierno) o UTC-4 (verano)
// SIEMPRE retornar timestamps en UTC usando el helper
const timestamp = createUTCTimestamp(año, mes, día);
```

### Rate Limits
```typescript
// Si la API tiene rate limits, esperar entre requests
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Esperar entre llamadas
await fetchWebPage(url1);
await sleep(1000); // 1 segundo
await fetchWebPage(url2);
```

### Eficiencia de Memoria
```typescript
// Usar async generators para procesar grandes volúmenes de datos
async function* collect() {
  // Obtener datos en lotes si es posible
  for (const batch of dataBatches) {
    for (const item of batch) {
      yield transformItem(item); // Yield inmediato, sin acumular en memoria
    }
  }
}
```

## Recursos Adicionales

- **Ejemplos de fuentes**: Explora las fuentes existentes en este directorio para ver ejemplos completos de README.md, metadata.json y collectors
- **Formato de metadata.json**: Ver la sección "Archivo metadata.json" arriba para la estructura completa
- **Mejores prácticas**: Ver la sección "Mejores Prácticas para Collectors" arriba para patrones de código recomendados

## Soporte

- **Issues**: Reporta problemas en [GitHub Issues](https://github.com/tu-usuario/hub.datalabs.cl/issues)
- **Discusiones**: Usa [GitHub Discussions](https://github.com/tu-usuario/hub.datalabs.cl/discussions) para preguntas
- **Email**: [contacto si aplica]

## Licencia

Los datos recopilados mantienen las licencias de sus fuentes originales. El código del proyecto está bajo licencia [especificar licencia, ej: MIT].

---

**¡Gracias por contribuir al Hub de Datos de Chile!** 🇨🇱

Tu aporte ayuda a democratizar el acceso a información pública y permite que más personas tomen decisiones informadas basadas en datos reales.
