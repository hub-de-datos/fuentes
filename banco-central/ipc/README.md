# Índice de Precios al Consumidor (IPC) - Banco Central de Chile

## Descripción

El Índice de Precios al Consumidor (IPC) mide la variación de los precios de una canasta de bienes y servicios representativa del consumo de los hogares chilenos. Es el principal indicador de inflación en Chile y es utilizado por el Banco Central para la toma de decisiones de política monetaria.

Este collector obtiene la **variación mensual del IPC** respecto al período anterior, con datos históricos disponibles desde 1928.

## Fuente Original

- **Organización**: Banco Central de Chile
- **URL**: https://si3.bcentral.cl/indicadoressiete/secure/Serie.aspx?gcode=IPC&param=UQBSAEYAYwAxAFIARABYADAALQBqAHAAWABKAHEAcQBzAHAAQgB4ADcATwBHAGIAMgBfAEwATgBOAHIAWQA1ACMAZwBsAC4AeABtAEwATQBsAHcAdQBvAGQARwBQAGUARQBvAG0ASwB4AEQAbABTAGgARgAxAGUAQgBxAHkAcwA5AG8ARQAzAGgAMQBPAFQARgBSAEwASABZAE0ARgBKAFoAMwBmAHYATgBoAGMANQBpAE8ANwBFAGMAJAA=
- **Formato**: HTML (tabla de datos)
- **Licencia**: Datos Públicos - Banco Central de Chile
- **Autenticación**: No requerida

## Especificaciones Técnicas

### ID de la Fuente
`banco-central-ipc`

### Frecuencia de Actualización
- **Frecuencia de la fuente**: Mensual
- **Calendario de actualización**: Primera semana de cada mes (datos del mes anterior)
- **Schedule del collector**: Mensual (ejecutar los días 10 de cada mes)

### Formato de Datos

**Campos principales:**
- `timestamp`: Fecha del dato (primer día del mes, TIMESTAMPTZ en UTC)
- `value`: Variación porcentual mensual del IPC
- `metadata`: JSON con información adicional

**Ejemplo de metadata:**
```json
{
  "tipo": "variacion_mensual",
  "fuente": "indicadores_diarios_bcentral"
}
```

### Rango Histórico
- **Datos disponibles desde**: 1928-01-01
- **Datos disponibles hasta**: Presente (actualización mensual)
- **Nota**: Datos históricos completos desde 1928

## Consideraciones de Calidad

### Confiabilidad
- **Alta**: Fuente oficial del Banco Central de Chile
- **Histórica**: Serie con más de 95 años de datos
- **Bien mantenida**: Actualización puntual mensual

### Cambios Metodológicos
- El IPC ha tenido varios cambios de base a lo largo de su historia
- El Banco Central mantiene la serie empalmada para permitir comparaciones históricas
- Cambios de base principales:
  - Base 2023=100 (actual)
  - Base 2018=100
  - Base 2013=100
  - Bases anteriores

### Notas de Interpretación
- Los datos son **variaciones porcentuales** respecto al mes anterior
- No es el índice absoluto, sino la variación mes a mes
- Los valores pueden ser positivos (inflación) o negativos (deflación)
- Chile usa zona horaria UTC-3 (invierno) o UTC-4 (verano)
- Los timestamps se normalizan a UTC usando el primer día de cada mes

## Ejemplos de Datos

### Respuesta HTML Original

La página contiene una tabla HTML con la siguiente estructura:

```html
<table id="gr">
  <tr>
    <td>Año</td>
    <td>Ene</td>
    <td>Feb</td>
    <!-- ... otros meses ... -->
  </tr>
  <tr>
    <td>2024</td>
    <td>0.5</td>
    <td>0.3</td>
    <!-- ... -->
  </tr>
  <!-- ... más años ... -->
</table>
```

### Datos Transformados

```json
{
  "source_id": "banco-central-ipc",
  "timestamp": "2024-01-01T00:00:00Z",
  "value": 0.5,
  "metadata": {
    "tipo": "variacion_mensual",
    "fuente": "indicadores_diarios_bcentral"
  }
}
```

## Notas de Implementación

### Método de Obtención
- **Web scraping**: Parse HTML de la página pública
- **Librería recomendada**: `cheerio` o `jsdom` para Node.js
- **Sin autenticación**: No requiere credenciales

### Estructura de la Tabla HTML
- Tabla con id `gr`
- Primera fila: cabecera con "Año" y nombres de meses
- Filas siguientes: año en primera columna, valores mensuales en columnas siguientes
- Valores vacíos indican que no hay datos para ese mes

### Parsing
1. Fetch HTML de la URL
2. Extraer tabla con id="gr"
3. Iterar sobre filas (excluyendo header)
4. Para cada fila:
   - Primera celda = año
   - Celdas siguientes = valores por mes (Ene=1, Feb=2, ..., Dic=12)
5. Transformar a timestamp UTC (primer día del mes)
6. Yield cada registro válido

### Validación de Datos
- Ignorar celdas vacías (meses sin datos)
- Validar que el valor sea numérico
- Validar que el año sea válido (>= 1928)
- Validar que el mes sea válido (1-12)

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
  console.error('Error al obtener datos del IPC:', error);
  throw error;
}
```

### Zona Horaria
- Chile: UTC-3 (abril-septiembre) o UTC-4 (octubre-marzo)
- Los timestamps se normalizan a UTC
- Usar primer día del mes a las 00:00:00 UTC

### Idempotencia
- Usar `ON CONFLICT (source_id, timestamp) DO UPDATE` en INSERT
- Los datos históricos no cambian (salvo correcciones menores)
- Los datos del mes actual pueden actualizarse hasta que sean definitivos

### Eficiencia
- La página contiene todos los datos históricos en una sola carga
- No hay necesidad de múltiples requests
- Procesar y yield datos por streaming para eficiencia de memoria

## Limitaciones

1. **Solo variación mensual**: Esta fuente proporciona variaciones porcentuales, no el índice absoluto
2. **Dependencia HTML**: Cambios en la estructura de la página pueden romper el scraping
3. **Sin metadata detallada**: No incluye información sobre cambios de base o metodología

## Alternativas

Para obtener más detalles (índices absolutos, series por componente, etc.), considerar:
- API BDE del Banco Central (requiere autenticación)
- Series específicas con códigos como `G073.IPC.IND.2023.M`

## Referencias

- [Indicadores Diarios - Banco Central](https://si3.bcentral.cl/indicadoressiete/)
- [Base de Datos Estadísticos (BDE)](https://si3.bcentral.cl/Siete/)
- [IPC Base 2023 - Información](https://www.bcentral.cl/en/content/-/detalle/banco-central-informa-sobre-calculo-del-ipc-sin-volatiles-considerando-la-nueva-canasta-del-ipc-base-2023-100)
