// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const BookModel = require('./models/bookModel');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/booktracker';

// ⚡ Correction : options obsolètes supprimées
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => { 
    console.error(err); 
    process.exit(1); 
  });

// REST routes

// Create book
app.post('/api/books', async (req, res) => {
  try {
    const data = req.body;
    // ensure numeric conversion
    data.pages = Number(data.pages);
    data.pagesRead = Number(data.pagesRead || 0);
    data.price = Number(data.price || 0);
    // finished default 0; if pagesRead >= pages -> finished = 1
    data.finished = (data.pagesRead && data.pages && data.pagesRead >= data.pages) ? 1 : 0;

    const book = new BookModel(data);
    const saved = await book.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// List books
app.get('/api/books', async (req, res) => {
  const books = await BookModel.find().sort({ createdAt: -1 });
  res.json(books);
});

// Update book (partial) - e.g., pagesRead update
app.patch('/api/books/:id', async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.pages !== undefined) update.pages = Number(update.pages);
    if (update.pagesRead !== undefined) update.pagesRead = Number(update.pagesRead);
    if (update.price !== undefined) update.price = Number(update.price);

    // If pages and pagesRead present or pagesRead present, recompute finished
    const doc = await BookModel.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });

    const newPages = update.pages !== undefined ? update.pages : doc.pages;
    const newPagesRead = update.pagesRead !== undefined ? update.pagesRead : doc.pagesRead;

    update.finished = (newPages && newPagesRead >= newPages) ? 1 : 0;

    const updated = await BookModel.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete
app.delete('/api/books/:id', async (req, res) => {
  try {
    const deleted = await BookModel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Serve index.html for SPA fallback (optional)
//app.get('/*', (req, res) => {
//  res.sendFile(path.join(__dirname, 'public/index.html'));
//});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
