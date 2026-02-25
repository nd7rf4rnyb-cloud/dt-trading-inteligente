# DT Trading Inteligente

Pagina web privada para traders profesionales.

## Códigos de Acceso

| Fecha | Código | Concepto |
|-------|--------|----------|
| 24/02/2026 | `Alpha8#` | Rendimiento excedente |
| 25/02/2026 | `Liquidez3$` | Disponibilidad de contrapartida |
| 26/02/2026 | `Spread7!` | Diferencial de precios |

## Instalación

```bash
npm install
npm run dev
```

## Tecnologías

- React + TypeScript
- Tailwind CSS
- Vite

## Estructura

```
src/
  components/   # Componentes reutilizables
  pages/        # Páginas (Login, Home, Formulario)
  sections/     # Secciones de la landing
  lib/          # Utilidades
public/         # Imágenes y archivos estáticos
```

## Configuración Supabase (opcional)

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ejecutar `supabase_schema.sql` en SQL Editor
3. Crear bucket "vip-receipts" en Storage
4. Copiar `.env.example` a `.env` y agregar credenciales
