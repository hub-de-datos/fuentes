# Política de Seguridad

## Alcance de Seguridad

Este repositorio contiene definiciones de fuentes de datos y código para recolectar datos públicos de Chile. Los datos manejados son inherentemente públicos y no contienen información sensible o confidencial.

## Consideraciones de Seguridad

Aunque este proyecto maneja exclusivamente datos públicos, tomamos en serio la seguridad del código y la infraestructura:

### Áreas de Preocupación

1. **Inyección de código**: Los collectors deben validar y sanitizar datos externos
2. **Dependencias vulnerables**: Mantenemos las dependencias actualizadas
3. **Scraping responsable**: Respetamos robots.txt y rate limits
4. **Validación de datos**: Prevenimos inyección SQL y XSS en metadatos

### Fuera del Alcance

- Datos personales (no manejamos ninguno)
- Autenticación (todos los datos son públicos)
- Información confidencial (todos los datos provienen de fuentes públicas oficiales)

## Reportar una Vulnerabilidad

Si descubres una vulnerabilidad de seguridad en este proyecto, por favor repórtala de manera responsable:

### Proceso de Reporte

1. **NO crees un issue público** si la vulnerabilidad es seria
2. **Contacta a los mantenedores** a través de:
   - Abriendo un issue con el título "SECURITY: [descripción breve]" sin detalles técnicos
   - Los mantenedores te contactarán de forma privada para más detalles
3. **Incluye la siguiente información**:
   - Descripción de la vulnerabilidad
   - Pasos para reproducirla
   - Impacto potencial
   - Sugerencias de remediación (si las tienes)

### Qué Esperar

- **Respuesta inicial**: Dentro de 48 horas
- **Evaluación**: Confirmaremos si es una vulnerabilidad real
- **Timeline de corrección**: Depende de la severidad
  - Crítica: 1-7 días
  - Alta: 1-2 semanas
  - Media/Baja: Próximo release programado
- **Crédito**: Te daremos crédito en el CHANGELOG si lo deseas

## Mejores Prácticas para Contribuidores

Al contribuir código a este proyecto:

### ✅ DEBES

- Validar todos los datos externos antes de procesarlos
- Usar consultas parametrizadas (aunque este repo no ejecuta SQL directamente)
- Sanitizar datos antes de incluirlos en metadatos JSON
- Manejar errores de red y timeouts apropiadamente
- Respetar rate limits de las fuentes de datos

### ❌ NO DEBES

- Hardcodear credenciales o API keys
- Hacer requests excesivos a fuentes externas
- Ejecutar código arbitrario de fuentes externas
- Ignorar errores de validación
- Incluir dependencias no verificadas

## Dependencias

### Auditoría de Dependencias

Ejecutamos auditorías regulares de seguridad:

```bash
npm audit
```

Si encuentras una vulnerabilidad en una dependencia:

1. Verifica si afecta nuestro uso específico
2. Abre un issue o PR con la actualización
3. Si es crítico, sigue el proceso de reporte de vulnerabilidades

### Dependencias Actuales

Este proyecto tiene dependencias mínimas:
- `cheerio`: Para parseo de HTML (web scraping)
- `typescript`, `tsx`, `@types/node`: Herramientas de desarrollo

## Actualizaciones de Seguridad

Las actualizaciones de seguridad se publican en:
- GitHub Security Advisories (si aplica)
- CHANGELOG.md del proyecto
- Issues etiquetados con `security`

## Historial de Vulnerabilidades

Actualmente no se han reportado vulnerabilidades de seguridad en este proyecto.

---

Última actualización: 2025-11-15
