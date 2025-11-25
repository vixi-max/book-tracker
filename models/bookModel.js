// models/bookModel.js
const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, trim: true },
  pages: { type: Number, required: true, min: 1 },
  status: {
    type: String,
    enum: ['Read','Re-read','DNF','Currently reading','Returned Unread','Want to read'],
    default: 'Want to read'
  },
  price: { type: Number, default: 0, min: 0 },
  pagesRead: { type: Number, default: 0, min: 0 },
  format: { type: String, enum: ['Print','PDF','Ebook','AudioBook'], default: 'Print' },
  suggestedBy: { type: String, trim: true },
  finished: { type: Number, default: 0 }, // 0 or 1
}, { timestamps: true });

module.exports = mongoose.model('Book', BookSchema);
