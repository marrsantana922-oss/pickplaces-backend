import fs from 'node:fs/promises';
import crypto from 'node:crypto';

import express from 'express';

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.static('images'));
app.use(express.json());

// CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); // allow all domains
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

async function readJson(file) {
  const fileContent = await fs.readFile(file, 'utf8');
  return JSON.parse(fileContent);
}

async function writeJson(file, data) {
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

app.get('/', (req, res) => {
  res.status(200).json({ message: 'PickPlaces API is running.' });
});

// available places
app.get('/places', async (req, res) => {
  try {
    const places = await readJson('./data/places.json');
    res.status(200).json({ places });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch places.' });
  }
});

// users
app.get('/users', async (req, res) => {
  try {
    const users = await readJson('./data/users.json');
    res.status(200).json({ users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

app.post('/users', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

  if (!name || name.length > 50) {
    return res
      .status(400)
      .json({ message: 'Name is required (50 characters max).' });
  }

  try {
    const users = await readJson('./data/users.json');

    if (users.some((user) => user.name.toLowerCase() === name.toLowerCase())) {
      return res.status(409).json({ message: 'That name already exists.' });
    }

    const newUser = { id: crypto.randomUUID(), name };
    users.push(newUser);
    await writeJson('./data/users.json', users);

    res.status(201).json({ user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create user.' });
  }
});

// deleting a user also deletes their places
app.delete('/users/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const users = await readJson('./data/users.json');

    if (!users.some((user) => user.id === userId)) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await writeJson(
      './data/users.json',
      users.filter((user) => user.id !== userId)
    );

    const userPlaces = await readJson('./data/user-places.json');
    delete userPlaces[userId];
    await writeJson('./data/user-places.json', userPlaces);

    res.status(200).json({ message: 'User deleted!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to delete user.' });
  }
});

// places of a user (user-places.json only stores the place ids)
app.get('/users/:userId/places', async (req, res) => {
  const { userId } = req.params;

  try {
    const places = await readJson('./data/places.json');
    const userPlaces = await readJson('./data/user-places.json');
    const placeIds = userPlaces[userId] ?? [];

    res.status(200).json({
      places: places.filter((place) => placeIds.includes(place.id)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch user places.' });
  }
});

app.post('/users/:userId/places', async (req, res) => {
  const { userId } = req.params;
  const placeId = req.body?.placeId;

  if (typeof placeId !== 'string') {
    return res.status(400).json({ message: 'placeId is required.' });
  }

  try {
    const users = await readJson('./data/users.json');
    const places = await readJson('./data/places.json');

    if (
      !users.some((user) => user.id === userId) ||
      !places.some((place) => place.id === placeId)
    ) {
      return res.status(404).json({ message: 'User or place not found.' });
    }

    const userPlaces = await readJson('./data/user-places.json');
    const placeIds = userPlaces[userId] ?? [];

    if (!placeIds.includes(placeId)) {
      userPlaces[userId] = [...placeIds, placeId];
      await writeJson('./data/user-places.json', userPlaces);
    }

    res.status(201).json({ message: 'Place added!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to add place.' });
  }
});

app.delete('/users/:userId/places/:placeId', async (req, res) => {
  const { userId, placeId } = req.params;

  try {
    const userPlaces = await readJson('./data/user-places.json');
    const placeIds = userPlaces[userId] ?? [];

    userPlaces[userId] = placeIds.filter((id) => id !== placeId);
    await writeJson('./data/user-places.json', userPlaces);

    res.status(200).json({ message: 'Place removed!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to remove place.' });
  }
});

// 404
app.use((req, res) => {
  res.status(404).json({ message: '404 - Not Found' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
