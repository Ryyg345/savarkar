const { Client } = require('pg');

async function seed() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'hindutva_archive',
  });

  await client.connect();
  console.log('Connected to database.');

  const books = [
    { title: "Biography of Babarao Savarkar", category: "Biography" },
    { title: "The Indian War of Independence 1857", category: "History" },
    { title: "The Story of My Transportation for Life", category: "Autobiography" },
    { title: "Newsletters from London", category: "Letters" },
    { title: "Life of Barrister Savarkar", category: "Biography" },
    { title: "Letters from Andamans", category: "Letters" },
    { title: "Inside the Enemy Camp", category: "History" },
    { title: "Historic Statements by Savarkar", category: "Political" },
    { title: "Hindu Rashtra Darshan", category: "Political Philosophy" },
    { title: "Hindu Pad Padshahi", category: "History" },
    { title: "Essentials of Hindutva", category: "Philosophy" },
  ];

  for (const book of books) {
    const existing = await client.query('SELECT id FROM work WHERE title = $1', [book.title]);
    if (existing.rows.length === 0) {
      await client.query(
        `INSERT INTO work (title, metadata, status, "createdAt") VALUES ($1, $2, $3, NOW())`,
        [book.title, JSON.stringify({ category: book.category, source: "BJP e-Library", description: `${book.category} work by V.D. Savarkar` }), 'pending']
      );
      console.log(`+ Seeded: ${book.title}`);
    } else {
      console.log(`- Skipped (exists): ${book.title}`);
    }
  }

  await client.end();
  console.log('\nDone! All books seeded.');
}

seed().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
