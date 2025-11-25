// public/js/book.js
// This is the Book class module requested by the TP.
// Exports Book class. Methods: constructor, currentlyAt, deleteBook.
// The class also contains a helper to compute percentage.

export default class Book {
  constructor({
    _id = null,
    title = '',
    author = '',
    pages = 0,
    status = 'Want to read',
    price = 0,
    pagesRead = 0,
    format = 'Print',
    suggestedBy = '',
    finished = 0,
    createdAt = null
  } = {}) {
    this._id = _id;
    this.title = title;
    this.author = author;
    this.pages = Number(pages);
    this.status = status;
    this.price = Number(price);
    this.pagesRead = Number(pagesRead);
    this.format = format;
    this.suggestedBy = suggestedBy;
    this.finished = Number(finished);
    this.createdAt = createdAt;
  }

  // returns "X / Y (Z%)"
  currentlyAt() {
    const p = this.pages || 0;
    const r = this.pagesRead || 0;
    const pct = p ? Math.round((r / p) * 100) : 0;
    return `${r} / ${p} (${pct}%)`;
  }

  // deleteBook: calls backend to delete by id (if present)
  // returns a Promise that resolves to true on success
  async deleteBook() {
    if (!this._id) throw new Error('No _id to delete');
    const res = await fetch(`/api/books/${this._id}`, { method: 'DELETE' });
    if (!res.ok) {
      const body = await res.json().catch(()=>({}));
      throw new Error(body.error || 'Delete failed');
    }
    return true;
  }

  // helper to compute percent number
  percent() {
    const p = this.pages || 0;
    const r = this.pagesRead || 0;
    return p ? Math.round((r / p) * 100) : 0;
  }
}
