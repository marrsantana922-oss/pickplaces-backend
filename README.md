# PickPlaces - Backend

Node + Express API. Users and the places each user chose are stored in JSON files inside `data/`.

## Routes

| Method | Route | What it does |
|--------|-------|--------------|
| GET | `/places` | Available places |
| GET | `/users` | List of users |
| POST | `/users` | Create a user. Body: `{ "name": "Ana" }` |
| DELETE | `/users/:userId` | Delete a user and their places |
| GET | `/users/:userId/places` | Places chosen by a user |
| POST | `/users/:userId/places` | Add a place. Body: `{ "placeId": "p3" }` |
| DELETE | `/users/:userId/places/:placeId` | Remove a place |

## Data files

- `places.json`: available places
- `users.json`: users (`id` + `name`)
- `user-places.json`: for each user id, the list of place ids they chose

## Run locally

1. `npm install`
2. `npm start` (http://localhost:3000)

## Deploy on Render

1. Upload this project to a GitHub repo.
2. In Render: New + > Web Service > pick the repo.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free
3. When it is live, open `https://YOUR-SERVICE.onrender.com/places` to check it.

Notes about the free plan: the service sleeps after 15 minutes without requests (about 1 minute to wake up),
and when it restarts or redeploys the JSON files go back to what is in the repo.
