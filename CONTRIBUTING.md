# Guía de Contribución

¡Gracias por tu interés en contribuir al Hub de Datos! Este documento te guiará en el proceso de contribución.

## Formas de Contribuir

Hay varias formas de contribuir a este proyecto:

1. **Proponer nuevas fuentes de datos**: Define nuevas fuentes de datos públicos chilenos
2. **Implementar collectors**: Escribe el código para recolectar datos de fuentes definidas
3. **Mejorar documentación**: Ayuda a clarificar y expandir la documentación
4. **Reportar problemas**: Informa sobre errores o inconsistencias en los datos
5. **Mejorar helpers**: Propón mejoras a las utilidades compartidas

## Proceso de Contribución

### 1. Para Proponer una Nueva Fuente de Datos

Si quieres agregar una nueva fuente de datos pero no sabes programar:

1. Crea un **issue** en GitHub describiendo la fuente
2. Incluye la siguiente información:
   - Nombre de la fuente de datos
   - URL donde se puede acceder
   - Descripción de qué datos contiene
   - Frecuencia de actualización (si la conoces)
   - Por qué sería útil tenerla en el Hub

La comunidad puede ayudarte a implementar el collector.

### 2. Para Implementar un Collector

Si quieres implementar el código para una fuente de datos:

1. **Fork** el repositorio
2. **Crea una rama** para tu feature: `git checkout -b feature/nombre-fuente`
3. **Revisa el README.md** para entender la estructura del proyecto
4. **Crea la estructura de directorios**:
   ```
   organizacion/nombre-fuente/
   ├── README.md       # Documentación de la fuente
   ├── metadata.json   # Metadatos estructurados
   └── collector.ts    # Implementación del collector
   ```

5. **Implementa el collector** siguiendo estos principios:
   - Usa los helpers compartidos cuando sea posible
   - Implementa como async generator que retorna `CollectorRecord`
   - Maneja errores apropiadamente
   - Incluye validaciones de datos
   - Documenta el código con comentarios claros

6. **Prueba tu collector**:
   ```bash
   npm run test:collector organizacion/nombre-fuente
   ```

7. **Documenta tu fuente**:
   - Completa el `README.md` con información detallada
   - Llena todos los campos del `metadata.json`
   - Explica cualquier consideración especial

8. **Crea un Pull Request** con:
   - Título descriptivo: "Agregar fuente: [Nombre de la fuente]"
   - Descripción de qué datos recolecta
   - Ejemplo de salida del collector
   - Capturas de pantalla si aplica

## Estándares de Código

### TypeScript

- Usa TypeScript estricto (configuración en `tsconfig.json`)
- Define tipos explícitos cuando sea necesario
- Evita `any`, usa tipos específicos

### Nomenclatura

- Directorios: `kebab-case` (ej: `banco-central/ipc`)
- Archivos: `kebab-case` (ej: `collector.ts`)
- Variables y funciones: `camelCase`
- Tipos e interfaces: `PascalCase`

### Documentación

- Documenta funciones complejas con comentarios JSDoc
- Incluye ejemplos en los README cuando sea posible
- Escribe en español para mantener coherencia

### Datos

- Timestamps siempre en UTC con `toISOString()`
- Valores numéricos como `number`, no strings
- Usa metadata JSONB para información adicional estructurada
- Valida datos antes de retornarlos

## Estructura de un Collector

Un collector típico debe:

```typescript
import type { CollectorRecord } from '../../types';
import { fetchHTML } from '../../helpers/http';
import { parseNumeric } from '../../helpers/numeric';

export async function* collect(): AsyncGenerator<CollectorRecord> {
  // 1. Obtener datos de la fuente
  const html = await fetchHTML('https://...');

  // 2. Parsear y transformar
  const records = parseData(html);

  // 3. Validar y retornar
  for (const record of records) {
    if (isValid(record)) {
      yield record;
    }
  }
}
```

## Helpers Disponibles

Revisa los helpers en `/helpers` antes de implementar tu propia solución:

- `http.ts`: Fetch de páginas web y APIs
- `html.ts`: Parseo de HTML y tablas
- `numeric.ts`: Parseo de números con formato chileno
- `date.ts`: Manejo de fechas y timestamps
- `table.ts`: Transformación de datos tabulares
- `validation.ts`: Validaciones básicas

## Revisión de Pull Requests

Revisaremos tu PR considerando:

1. **Calidad de los datos**: ¿Los datos son precisos y confiables?
2. **Código limpio**: ¿Es legible y mantenible?
3. **Documentación**: ¿Está bien documentado?
4. **Manejo de errores**: ¿Maneja casos edge apropiadamente?
5. **Uso de helpers**: ¿Reutiliza código existente?
6. **Coherencia**: ¿Sigue las convenciones del proyecto?

## Código de Conducta

Este proyecto adhiere a un código de conducta (ver `CODE_OF_CONDUCT.md`). Al participar, te comprometes a mantener un ambiente respetuoso y colaborativo.

## Preguntas

Si tienes preguntas:

- Abre un **issue** con la etiqueta "question"
- Revisa los **issues existentes** por si ya fue respondida
- Consulta el **README.md** principal para documentación completa

## Licencia

Al contribuir, aceptas que tus contribuciones se licenciarán bajo la misma licencia MIT del proyecto.

---

¡Gracias por contribuir al Hub de Datos y ayudar a democratizar el acceso a datos públicos de Chile!
