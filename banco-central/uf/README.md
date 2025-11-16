# Unidad de Fomento (UF) - Banco Central de Chile

## Descripción

La Unidad de Fomento (UF) es una unidad de cuenta indexada a la inflación utilizada en Chile. Su valor en pesos chilenos se reajusta diariamente según la variación del Índice de Precios al Consumidor (IPC).

La UF es ampliamente utilizada en Chile para:
- Contratos de crédito hipotecario
- Arriendos y contratos de largo plazo
- Inversiones y ahorros
- Cálculos tributarios y legales

Este collector obtiene los **valores diarios de la UF en pesos chilenos**, con datos históricos disponibles desde 1977.

## Fuente Original

- **Organización**: Banco Central de Chile
- **URL**: https://si3.bcentral.cl/indicadoressiete/secure/Serie.aspx?gcode=UF&param=RABmAFYAWQB3AGYAaQBuAEkALQAzADUAbgBNAGgAaAAkADUAVwBQAC4AbQBYADAARwBOAGUAYwBjACMAQQBaAHAARgBhAGcAUABTAGUAYwBsAEMAMQA0AE0AawBLAF8AdQBDACQASABzAG0AXwA2AHQAawBvAFcAZwBKAEwAegBzAF8AbgBMAHIAYgBDAC4ARQA3AFUAVwB4AFIAWQBhAEEAOABkAHkAZwAxAEEARAA=
- **Formato**: HTML (tabla de datos diarios)
- **Licencia**: Datos Públicos - Banco Central de Chile
- **Autenticación**: No requerida

## Especificaciones Técnicas

### ID de la Fuente
`banco-central-uf`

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
  "fuente": "indicadores_diarios_bcentral"
}
```

### Rango Histórico
- **Datos disponibles desde**: 1977-01-01
- **Datos disponibles hasta**: Presente (actualización diaria)
- **Nota**: Actualmente el collector solo obtiene datos del año actual. La implementación de fetching histórico multi-año está pendiente.

## Consideraciones de Calidad

### Confiabilidad
- **Muy Alta**: Fuente oficial del Banco Central de Chile
- **Histórica**: Serie con casi 50 años de datos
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

La página contiene una tabla HTML con la siguiente estructura:

```html
<table id="gr">
  <thead>
    <tr>
      <th>Día</th>
      <th>Enero</th>
      <th>Febrero</th>
      <!-- ... otros meses ... -->
      <th>Diciembre</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>38.419,17</td>
      <td>38.381,93</td>
      <!-- ... -->
    </tr>
    <tr>
      <td>2</td>
      <td>38.421,65</td>
      <td>38.379,45</td>
      <!-- ... -->
    </tr>
    <!-- ... días 3-31 ... -->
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
  "source_id": "banco-central-uf",
  "timestamp": "2025-01-01T00:00:00Z",
  "value": 38419.17,
  "metadata": {
    "tipo": "valor_diario",
    "unidad": "pesos_chilenos",
    "fuente": "indicadores_diarios_bcentral"
  }
}
```

## Notas de Implementación

### Método de Obtención
- **Web scraping**: Parse HTML de la página pública
- **Librería**: `cheerio` para parsing HTML
- **Sin autenticación**: No requiere credenciales

### Estructura de la Tabla HTML
- Tabla con id `gr`
- Primera fila: cabecera con "Día" y nombres de meses (Enero, Febrero, etc.)
- Filas siguientes: día (1-31) en primera columna, valores mensuales en columnas siguientes
- Celdas vacías para días que no existen en un mes (ej: 31 de febrero)

### Parsing
1. Fetch HTML de la URL
2. Extraer tabla con id="gr"
3. Extraer headers (nombres de meses)
4. Iterar sobre filas de datos (días 1-31)
5. Para cada fila:
   - Primera celda = día del mes
   - Celdas siguientes = valores por mes
6. Expandir a data points diarios: (año, mes, día, valor)
7. Transformar a timestamp UTC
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

**Limitación actual**: Por el momento, el fetching incremental solo funciona para el año actual. La implementación de fetching histórico multi-año está pendiente debido a la complejidad del mecanismo de selección de año en la página ASP.NET.

## Limitaciones

1. **Solo año actual**: La implementación actual solo obtiene datos del año en curso. El fetching de años históricos (1977-presente) está pendiente de implementar.

2. **Dependencia HTML**: Cambios en la estructura de la página pueden romper el scraping.

3. **Selector de año ASP.NET**: La página usa un complejo mecanismo ASP.NET con ViewState para cambiar de año, lo que dificulta el acceso programático a años históricos.

4. **Días festivos**: La tabla puede tener valores repetidos en días festivos (usan el valor del último día hábil).

## Roadmap de Mejoras

### Prioridad Alta
- [ ] Implementar fetching multi-año para obtener datos históricos completos (1977-presente)
- [ ] Investigar y documentar el mecanismo de POST para seleccionar años en la página ASP.NET

### Prioridad Media
- [ ] Añadir validación de días festivos chilenos
- [ ] Implementar cache para reducir requests repetidos
- [ ] Añadir tests unitarios específicos para parsing de formato chileno

### Prioridad Baja
- [ ] Considerar API alternativa (BDE del Banco Central) si está disponible
- [ ] Añadir metadata con información de días festivos

## Alternativas

Para obtener datos históricos completos mientras se implementa el fetching multi-año:
- **Manual**: Descargar tablas por año manualmente y cargarlas
- **API BDE del Banco Central**: Requiere autenticación pero proporciona acceso programático completo
- **Datasets públicos**: Existen datasets CSV con históricos de UF en repositorios públicos

## Referencias

- [Indicadores Diarios - Banco Central](https://si3.bcentral.cl/indicadoressiete/)
- [¿Qué es la UF?](https://www.bcentral.cl/areas/estadisticas/uf-e-ipc)
- [Base de Datos Estadísticos (BDE)](https://si3.bcentral.cl/Siete/)
- [Valor oficial de la UF](https://www.sii.cl/valores_y_fechas/uf/uf2025.htm)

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
