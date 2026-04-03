const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const JSON_FILE = path.join(__dirname, 'todos.json');

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'todoapp';
const COLLECTION = 'todos';

let db;
let useJson = false;

app.use(cors());
app.use(express.json());

// JSON file fallback functions
function readJson() {
  if (!fs.existsSync(JSON_FILE)) return [];
  return JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
}

function writeJson(data) {
  fs.writeFileSync(JSON_FILE, JSON.stringify(data, null, 2));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Connect to MongoDB or fall back to JSON
async function connectDB() {
  try {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.log('MongoDB unavailable, using JSON file storage');
    useJson = true;
  }
}

// GET all todos
app.get('/api/todos', async (req, res) => {
  try {
    if (useJson) {
      return res.json(readJson());
    }
    const todos = await db.collection(COLLECTION).find().toArray();
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create todo
app.post('/api/todos', async (req, res) => {
  try {
    const { text, completed = false } = req.body;
    if (useJson) {
      const todos = readJson();
      const todo = { _id: generateId(), text, completed };
      todos.push(todo);
      writeJson(todos);
      return res.status(201).json(todo);
    }
    const result = await db.collection(COLLECTION).insertOne({ text, completed });
    const todo = await db.collection(COLLECTION).findOne({ _id: result.insertedId });
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update todo
app.put('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed } = req.body;
    if (useJson) {
      const todos = readJson();
      const idx = todos.findIndex(t => t._id === id);
      if (idx === -1) return res.status(404).json({ error: 'Not found' });
      todos[idx] = { ...todos[idx], text, completed };
      writeJson(todos);
      return res.json(todos[idx]);
    }
    const result = await db.collection(COLLECTION).findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { text, completed } },
      { returnDocument: 'after' }
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE single todo
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (useJson) {
      const todos = readJson();
      const filtered = todos.filter(t => t._id !== id);
      writeJson(filtered);
      return res.status(204).send();
    }
    await db.collection(COLLECTION).deleteOne({ _id: new ObjectId(id) });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE completed todos
app.delete('/api/todos', async (req, res) => {
  try {
    if (useJson) {
      const todos = readJson().filter(t => !t.completed);
      writeJson(todos);
      return res.status(204).send();
    }
    await db.collection(COLLECTION).deleteMany({ completed: true });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
