import { createConnection } from 'typeorm';
import { Work } from './src/works/work.entity';
import { PageContent } from './src/works/page-content.entity';

async function seed() {
  const connection = await createConnection({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'postgres',
    database: 'hindutva_archive',
    entities: [Work, PageContent],
    synchronize: true,
  });

  const workRepo = connection.getRepository(Work);

  const books = [
    { title: "Biography of Babarao Savarkar", category: "Biography" },
    { title: "The Indian War of Independence 1857", category: "History" },
    { title: "The Story of MY TRANSPORTATION FOR LIFE", category: "Autobiography" },
    { title: "NEWSLETTERS FROM LONDON", category: "Newsletters" },
    { title: "Life of Barrister Savarkar", category: "Biography" },
    { title: "Letters from Andamans", category: "Letters" },
    { title: "INSIDE THE ENEMY CAMP", category: "History" },
    { title: "Historic Statements By Savarkar", category: "Political" },
    { title: "Hindu Rashtra Darshan", category: "Political" },
    { title: "Hindu Pad Padshahi - English", category: "History" },
    { title: "Essentials of Hindutva", category: "Philosophy" },
  ];

  for (const book of books) {
    const exists = await workRepo.findOneBy({ title: book.title });
    if (!exists) {
      await workRepo.save({
        title: book.title,
        metadata: { category: book.category, description: "Imported from BJP e-Library collection." },
        status: 'pending'
      });
      console.log(`Seeded: ${book.title}`);
    }
  }

  await connection.close();
}

seed().catch(err => console.error(err));
