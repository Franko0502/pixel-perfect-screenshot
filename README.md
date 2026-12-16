# Casa Tibia

Diagnóstico térmico de viviendas del valle del Maule desde el celular.
Proyecto de Franko Matías Ruiz López para ProtoTips Lab 2026.

## Cómo está hecho

- **Sitio:** React + Vite + TanStack Router + Tailwind. Es un sitio estático: no necesita servidor.
- **Datos:** Supabase propio (proyecto `casa-tibia`). Tablas `diagnosticos` y `contactos`.
  El público solo puede insertar filas; para leerlas hay que entrar al panel de Supabase.
  El esquema está en `supabase/migrations/`.
- **Conexión:** `.env` tiene la URL y la clave pública de Supabase.

## Comandos

```bash
npm install
npm run dev        # abre la app en local
npm test           # pruebas
npm run build      # genera la carpeta dist/ lista para publicar
```

## Publicar

`dist/` se puede subir a cualquier hosting de archivos estáticos.
Para GitHub Pages está el flujo `.github/workflows/pages.yml` (se ejecuta a mano desde
la pestaña Actions). Con GitHub gratis, Pages necesita que el repositorio sea público.
