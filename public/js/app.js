// public/js/app.js
import Book from './book.js';

const api = {
  list: () => fetch('/api/books').then(r => r.json()),
  create: (payload) => fetch('/api/books', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  }).then(r => r.json()),
  patch: (id, payload) => fetch(`/api/books/${id}`, {
    method: 'PATCH',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  }).then(r => r.json()),
  delete: (id) => fetch(`/api/books/${id}`, { method: 'DELETE' }).then(r => r.json())
};

const form = document.getElementById('book-form');
const booksContainer = document.getElementById('books-container');
const totals = {
  totalBooks: document.getElementById('total-books'),
  finished: document.getElementById('books-finished'),
  pagesReadTotal: document.getElementById('pages-read-total')
};

async function loadBooks() {
  const raw = await api.list();
  const books = raw.map(b => new Book(b));
  renderList(books);
  updateTotals(books);
}

function updateTotals(books) {
  totals.totalBooks.textContent = books.length;
  totals.finished.textContent = books.filter(b => b.finished === 1).length;
  totals.pagesReadTotal.textContent = books.reduce((s,b)=> s + (b.pagesRead||0), 0);
}

function createBookCard(book) {
  const card = document.createElement('div');
  card.className = 'bg-white p-4 rounded-lg shadow flex flex-col md:flex-row md:items-center md:justify-between';
  const left = document.createElement('div');
  left.className = 'flex-1';

  const title = document.createElement('h4');
  title.className = 'font-semibold';
  title.textContent = book.title;

  const meta = document.createElement('div');
  meta.className = 'text-sm text-slate-600';
  meta.innerHTML = `${escapeHtml(book.author || 'Unknown')} • ${book.format} • ${book.status}`;

  const progressBarWrapper = document.createElement('div');
  progressBarWrapper.className = 'mt-3 w-full';
  const pct = book.percent();
  const barOuter = document.createElement('div');
  barOuter.className = 'w-full bg-slate-200 rounded-full h-3';
  const barInner = document.createElement('div');
  barInner.className = 'rounded-full h-3';
  barInner.style.width = pct + '%';
  // color depending on pct
  barInner.style.background = pct >= 100 ? '#059669' : 'linear-gradient(to right, #3b82f6, #06b6d4)';

  barOuter.appendChild(barInner);
  progressBarWrapper.appendChild(barOuter);

  const progressText = document.createElement('div');
  progressText.className = 'text-xs text-slate-500 mt-1';
  progressText.textContent = book.currentlyAt();

  left.appendChild(title);
  left.appendChild(meta);
  left.appendChild(progressBarWrapper);
  left.appendChild(progressText);

  const right = document.createElement('div');
  right.className = 'mt-3 md:mt-0 md:ml-4 flex flex-col gap-2 items-end';

  // pagesRead input + update button
  const pagesReadInput = document.createElement('input');
  pagesReadInput.type = 'number';
  pagesReadInput.min = 0;
  pagesReadInput.value = book.pagesRead || 0;
  pagesReadInput.className = 'p-1 border rounded w-28 text-sm';

  const updateBtn = document.createElement('button');
  updateBtn.className = 'bg-amber-500 text-white px-3 py-1 rounded text-sm';
  updateBtn.textContent = 'Update progress';

  updateBtn.addEventListener('click', async () => {
    const newRead = Number(pagesReadInput.value || 0);
    if (newRead < 0 || newRead > book.pages) {
      alert('Pages read must be between 0 and total pages');
      return;
    }
    try {
      const updated = await api.patch(book._id, { pagesRead: newRead });
      Object.assign(book, updated);
      loadBooks(); // refresh
    } catch (e) {
      alert('Update failed: ' + e.message);
    }
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'bg-red-600 text-white px-3 py-1 rounded text-sm';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', async () => {
    if (!confirm('Delete this book?')) return;
    try {
      await book.deleteBook();
      loadBooks();
    } catch (e) {
      alert('Delete failed: ' + e.message);
    }
  });

  // Quick mark as finished
  const finishBtn = document.createElement('button');
  finishBtn.className = 'bg-green-600 text-white px-3 py-1 rounded text-sm';
  finishBtn.textContent = 'Mark finished';
  finishBtn.addEventListener('click', async () => {
    try {
      await api.patch(book._id, { pagesRead: book.pages }); // set pagesRead = pages -> finished computed server-side
      loadBooks();
    } catch (e) {
      alert('Failed: ' + e.message);
    }
  });

  right.appendChild(pagesReadInput);
  right.appendChild(updateBtn);
  right.appendChild(finishBtn);
  right.appendChild(deleteBtn);

  card.appendChild(left);
  card.appendChild(right);
  return card;
}

function renderList(books) {
  booksContainer.innerHTML = '';
  if (!books.length) {
    booksContainer.innerHTML = `<div class="text-slate-500">No books yet.</div>`;
    return;
  }
  books.forEach(b => {
    const card = createBookCard(b);
    booksContainer.appendChild(card);
  });
}

// Simple HTML escape
function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

// form submit
form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const fd = new FormData(form);
  const payload = {
    title: fd.get('title'),
    author: fd.get('author'),
    pages: Number(fd.get('pages') || 0),
    status: fd.get('status'),
    price: Number(fd.get('price') || 0),
    pagesRead: Number(fd.get('pagesRead') || 0),
    format: fd.get('format'),
    suggestedBy: fd.get('suggestedBy'),
    finished: fd.get('finished') ? 1 : 0
  };

  // if pagesRead equals pages, finished becomes 1 — backend will recompute safely
  try {
    await api.create(payload);
    form.reset();
    loadBooks();
  } catch (err) {
    alert('Add failed: ' + (err.message || err));
  }
});

// initial load
loadBooks();
