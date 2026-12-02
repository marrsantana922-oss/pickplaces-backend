# PickPlaces - Backend

API en Node + Express para el proyecto PickPlaces. Guarda los usuarios y los lugares que eligió cada uno en archivos JSON dentro de `data/`.

## Archivos

- `app.js`: servidor y rutas de la API. Incluye CORS y sirve las imágenes de la carpeta `images/`.
- `data/places.json`: lugares disponibles.
- `data/users.json`: usuarios (`id` y `name`).
- `data/user-places.json`: para cada id de usuario, la lista de ids de lugares que eligió.

## Rutas

- `GET /places`: lugares disponibles.
- `GET /users`: lista de usuarios.
- `POST /users`: crea un usuario. Recibe `{ "name": "Ana" }`. No permite nombres repetidos.
- `DELETE /users/:userId`: borra un usuario y sus lugares.
- `GET /users/:userId/places`: lugares elegidos por ese usuario.
- `POST /users/:userId/places`: agrega un lugar. Recibe `{ "placeId": "p3" }`.
- `DELETE /users/:userId/places/:placeId`: saca un lugar.

## Cómo correrlo

1. `npm install`
2. `npm start` (queda en http://localhost:3000)

## Despliegue

Está desplegado en Render como Web Service (Build: `npm install`, Start: `npm start`). El front en Vercel consume esta API.

En el plan gratis, el servicio se duerme tras 15 minutos sin uso y la primera carga puede tardar cerca de 1 minuto. Además, cuando Render lo reinicia, los archivos JSON vuelven a lo que hay en el repositorio.