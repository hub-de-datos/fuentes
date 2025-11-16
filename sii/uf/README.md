# Unidad de Fomento (UF) - Servicio de Impuestos Internos (SII)

## Descripción

La Unidad de Fomento (UF) es una unidad de cuenta indexada a la inflación utilizada en Chile. Su valor en pesos chilenos se reajusta diariamente según la variación del Índice de Precios al Consumidor (IPC).

La UF es ampliamente utilizada en Chile para:
- Contratos de crédito hipotecario
- Arriendos y contratos de largo plazo
- Inversiones y ahorros
- Cálculos tributarios y legales

Este collector obtiene los **valores diarios de la UF en pesos chilenos**, con datos históricos disponibles desde 1990 del Servicio de Impuestos Internos (SII).

## Fuente Original

- **Organización**: Servicio de Impuestos Internos (SII)
- **URL Base**: https://www.sii.cl/valores_y_fechas/uf/
- **URL Pattern (2013+)**: https://www.sii.cl/valores_y_fechas/uf/uf{year}.htm
- **URL Pattern (1990-2012)**: https://www.sii.cl/pagina/valores/uf/uf{year}.htm
- **Formato**: HTML (tablas de datos diarios por mes)
- **Licencia**: Datos Públicos - SII Chile
- **Autenticación**: No requerida

## Especificaciones Técnicas

### ID de la Fuente
`sii-uf`

### Frecuencia de Actualización
- **Frecuencia de la fuente**: Diaria
- **Calendario de actualización**: Cada día hábil (lunes a viernes)
- **Schedule del collector**: Diario (ejecutar temprano en la mañana)

### Formato de Datos

**Campos principales:**
- `timestamp`: Fecha del dato (TIMESTAMPTZ en UTC)
- `value`: Valor de la UF en pesos chilenos
- `metadata`: JSON con información adicional

**Ejemplo de metadata:**
```json
{
  "tipo": "valor_diario",
  "unidad": "pesos_chilenos",
  "fuente": "sii"
}
```

### Rango Histórico
- **Datos disponibles desde**: 1990-01-01
- **Datos disponibles hasta**: Presente (actualización diaria)
- **Nota**: El collector obtiene datos históricos completos desde 1990 usando URLs simples del SII.

## Consideraciones de Calidad

### Confiabilidad
- **Muy Alta**: Fuente oficial del Servicio de Impuestos Internos
- **Histórica**: Datos desde 1990
- **Actualización puntual**: Valores publicados diariamente
- **Referencia legal**: Valor oficial para contratos y operaciones financieras

### Cálculo de la UF
- La UF se calcula en base al IPC del mes anterior
- Los valores diarios del mes se calculan por interpolación
- Los valores son definitivos una vez publicados
- El Banco Central es la única entidad autorizada para publicar el valor oficial

### Notas de Interpretación
- Los datos son **valores absolutos** en pesos chilenos
- La UF siempre aumenta (nunca disminuye) debido a la inflación acumulada
- El valor se actualiza cada día hábil
- Fines de semana y festivos usan el último valor hábil
- Chile usa zona horaria UTC-3 (invierno) o UTC-4 (verano)
- Los timestamps se normalizan a UTC usando medianoche del día correspondiente

## Ejemplos de Datos

### Respuesta HTML Original

La página contiene tablas HTML organizadas por mes:

```html
<table class="table table-hover table-bordered">
  <tbody>
    <tr>
      <th colspan='6'><h2>Enero</h2></th>
    </tr>
    <tr>
      <th>1</th>
      <td>38.419,17</td>
      <th>11</th>
      <td>38.367,21</td>
      <th>21</th>
      <td>38.391,94</td>
    </tr>
    <!-- ... más filas ... -->
  </tbody>
</table>
```

**Notas sobre el formato:**
- Separador decimal: coma (,)
- Separador de miles: punto (.)
- Ejemplo: `38.419,17` = 38419.17 pesos

### Datos Transformados

```json
{
  "source_id": "sii-uf",
  "timestamp": "2025-01-01T00:00:00Z",
  "value": 38419.17,
  "metadata": {
    "tipo": "valor_diario",
    "unidad": "pesos_chilenos",
    "fuente": "sii"
  }
}
```

## Notas de Implementación

### Método de Obtención
- **Web scraping**: Parse HTML de la página pública
- **Librería**: `cheerio` para parsing HTML
- **Sin autenticación**: No requiere credenciales

### Estructura de la Tabla HTML (SII)
- Múltiples tablas, una por mes (class `table table-hover table-bordered`)
- Cada tabla tiene header con nombre del mes en español
- Filas organizadas en 3 columnas de pares día-valor
- Ejemplo: `<th>1</th><td>38.419,17</td><th>11</th><td>38.367,21</td><th>21</th><td>38.391,94</td>`
- Celdas vacías para días que no existen en un mes (ej: 31 de febrero)

### Parsing
1. Generar URL según el año (patrón 2013+ o 1990-2012)
2. Fetch HTML de la URL
3. Seleccionar todas las tablas con class `table table-hover table-bordered`
4. Para cada tabla:
   - Extraer nombre del mes del header (`<th><h2>Enero</h2></th>`)
   - Mapear nombre a número de mes (1-12)
5. Para cada fila de la tabla:
   - Extraer pares día-valor de las celdas
   - Procesar 3 pares por fila (día 1-10, 11-20, 21-31)
6. Validar y parsear cada valor numérico (formato chileno)
7. Crear timestamp UTC para cada fecha válida
8. Yield cada registro válido

### Validación de Datos
- Ignorar celdas vacías (días que no existen en un mes)
- Validar que el valor sea numérico y positivo
- Validar que el día sea válido (1-31)
- Validar que el mes sea válido (1-12)
- Validar que la fecha resultante sea válida (ej: no 31 de febrero)

### Formato Numérico (Locale Chileno)
```typescript
// Input: "38.419,17"
// Output: 38419.17

function parseChileanNumber(value: string): number {
  return parseFloat(
    value
      .replace(/\./g, '')  // Eliminar separadores de miles
      .replace(',', '.')    // Convertir coma decimal a punto
  );
}
```

### Manejo de Errores
```typescript
try {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const html = await response.text();
  // ... parsear HTML ...
} catch (error) {
  console.error('Error al obtener datos de UF:', error);
  throw error;
}
```

### Zona Horaria
- Chile: UTC-3 (abril-septiembre) o UTC-4 (octubre-marzo)
- Los timestamps se normalizan a UTC
- Usar medianoche (00:00:00 UTC) del día correspondiente

### Idempotencia
- Usar `ON CONFLICT (source_id, timestamp) DO UPDATE` en INSERT
- Los valores históricos no cambian (son definitivos)
- Los valores del día actual pueden actualizarse durante el día hasta que sean definitivos

### Soporte de Fetching Incremental
El collector soporta fetching incremental mediante el parámetro `lastDate`:

```typescript
// Obtener solo datos nuevos desde la última fecha conocida
for await (const record of collect({ lastDate: new Date('2024-12-31') })) {
  // Procesar solo records posteriores a 2024-12-31
}
```

**Fetching histórico completo**: El collector puede obtener datos desde 1990 hasta el presente. El fetching incremental optimiza las solicitudes obteniendo solo los años necesarios desde la última fecha conocida.

## Limitaciones

1. **Datos desde 1990**: El SII solo publica datos desde 1990. Para datos anteriores (1977-1989), se requeriría usar el Banco Central u otra fuente.

2. **Dependencia HTML**: Cambios en la estructura de la página pueden romper el scraping.

3. **Cambio de URL en 2013**: El SII cambió la estructura de URLs en 2013, requiriendo lógica para manejar ambos patrones.

4. **Días festivos**: La tabla puede tener valores repetidos en días festivos (usan el valor del último día hábil).

## Roadmap de Mejoras

### Prioridad Media
- [ ] Añadir validación de días festivos chilenos
- [ ] Implementar cache para reducir requests repetidos
- [ ] Añadir tests unitarios específicos para parsing de formato chileno
- [ ] Considerar agregar datos 1977-1989 desde otra fuente (Banco Central)

### Prioridad Baja
- [ ] Añadir metadata con información de días festivos
- [ ] Implementar fallback al Banco Central si SII no está disponible

## Alternativas

Fuentes alternativas para datos de UF:
- **Banco Central de Chile**: Datos desde 1977, pero requiere manejar ASP.NET complejo
- **API BDE del Banco Central**: Requiere autenticación pero proporciona acceso programático completo
- **CMF Chile API**: API alternativa con valores de UF
- **Datasets públicos**: Existen datasets CSV con históricos de UF en repositorios públicos

## Referencias

- [Valores de la UF - SII](https://www.sii.cl/valores_y_fechas/uf/)
- [Valores de la UF 2025 - SII](https://www.sii.cl/valores_y_fechas/uf/uf2025.htm)
- [¿Qué es la UF? - Banco Central](https://www.bcentral.cl/areas/estadisticas/uf-e-ipc)
- [Indicadores Diarios - Banco Central](https://si3.bcentral.cl/indicadoressiete/)
- [Base de Datos Estadísticos (BDE)](https://si3.bcentral.cl/Siete/)

## Uso Práctico

La UF es fundamental en Chile para:
- **Créditos Hipotecarios**: La mayoría están denominados en UF para proteger al banco de la inflación
- **Multas y Sanciones**: Muchas multas legales se expresan en UF
- **Contratos de Arriendo**: Arriendos comerciales frecuentemente se pactan en UF
- **Ahorro e Inversión**: Depósitos a plazo y bonos en UF protegen contra inflación

**Ejemplo**: Un crédito hipotecario de 2.000 UF tiene un valor que varía diariamente:
- Si UF = $38.419,17 → Deuda = $76.838.340
- Si UF = $40.000,00 → Deuda = $80.000.000

Esto permite que el valor real de la deuda se mantenga constante a pesar de la inflación.
