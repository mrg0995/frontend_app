# rejoya · frontend

Web de **rejoya**, una plataforma de compraventa de joyas de segunda mano entre particulares. Proyecto final del Máster de Formación Permanente en Full Stack Developer (UNIR).

Hecha con Angular 22. Necesita la API del repositorio [backend_app](https://github.com/mrg0995/backend_app) arrancada.

## Qué se puede hacer

- **Sin cuenta:** ver la portada, buscar joyas con filtros (texto, categoría, precio, estado, ubicación) y orden, ver el detalle de un artículo con su mapa aproximado y el perfil público del vendedor.
- **Usuario:**
  - registrarse, iniciar sesión y editar su perfil con foto;
  - publicar joyas con hasta 5 fotos, editarlas, marcarlas como vendidas y borrarlas (Mis artículos);
  - escribir al vendedor y chatear en tiempo real (Mensajes);
  - recibir avisos en tiempo real (Avisos);
  - guardar favoritos;
  - reportar un artículo, un usuario o una conversación.
- **Moderador:** revisar los reportes pendientes, decidir (mantener, retirar el artículo, avisar o bloquear al usuario) y consultar el historial.
- **Administrador:** todo lo del moderador, y además gestionar usuarios (roles, bloqueo y baja) y categorías, y ver las estadísticas.

## Requisitos

- Node.js 22.9 o superior
- pnpm
- La API de [backend_app](https://github.com/mrg0995/backend_app) instalada y arrancada en `http://localhost:3000` (su README explica cómo, con los datos de prueba)

## Cómo arrancarlo

1. Instala las dependencias:
   ```bash
   pnpm install
   ```
2. Arranca la web:
   ```bash
   pnpm start
   ```
3. Abre http://localhost:4200

`pnpm start` usa `proxy.conf.json` para enviar `/api` y `/uploads` a la API en el puerto 3000.

Para entrar, usa los usuarios de prueba del README del backend (por ejemplo `usuario@test.com`, `moderador@test.com` o `admin@test.com`, todos con la contraseña `12345678`).

## Estructura

```
src/app/
  core/          servicios comunes (sesión, socket, categorías, favoritos, reportes), modelos y guards
  features/      una carpeta por apartado: inicio, busqueda, articulos, perfil, mensajes,
                 notificaciones, favoritos, moderacion, admin, auth, ayuda y legal
  shared/        cabecera, menú, tarjeta de artículo, botón de favorito, reportar y mapa
src/styles.css   paleta de colores (navy, blanco y dorado) y clases comunes
```

Cada apartado tiene sus rutas y se carga solo cuando se visita.

## Pruebas

- `pnpm test`: pruebas unitarias
- `pnpm build`: comprueba que la aplicación compila

## Equipo

Javier Núñez García-Bueno, Mariel Godoy Pinpin, Mario Ramírez Gallego, Pamela Olate Lopez y Adel Toutouh El Bouchti.

## Mejoras futuras

- **Valoraciones** entre comprador y vendedor.
- **Despliegue** en un servidor.
- **Búsqueda por ubicación** con el mismo desplegable de provincias que el formulario del artículo.
