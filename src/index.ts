import { Memory } from 'mem0ai/oss';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error('Missing OPENAI_API_KEY in environment. Run: source .envrc');
  process.exit(1);
}

const memory = new Memory({
  version: 'v1.1',
  embedder: {
    provider: 'openai',
    config: { apiKey, model: 'text-embedding-3-small' },
  },
  vectorStore: {
    provider: 'memory',
    config: { collectionName: 'demo', dimension: 1536 },
  },
  llm: {
    provider: 'openai',
    config: { apiKey, model: 'gpt-4o-mini' },
  },
  historyDbPath: 'memory.db',
  graphStore: {
    provider: 'neo4j',
    config: {
      url: 'bolt://localhost:7687',
      username: 'neo4j',
      password: 'password123',
    },
  },
  enableGraph: true,
});

const USER_ID = 'demo-user';

async function main() {
  console.log('=== mem0 Demo ===\n');

  // 1. Add memories
  console.log('1. Adding memories...');
  await memory.add(
    [{ role: 'user', content: 'My name is Bhuvesh. I love TypeScript and building AI apps.' }],
    { userId: USER_ID }
  );
  await memory.add(
    [{ role: 'user', content: 'I prefer concise code and hate boilerplate.' }],
    { userId: USER_ID }
  );
  await memory.add(
    [{ role: 'user', content: 'My favourite framework is Next.js.' }],
    { userId: USER_ID }
  );
  console.log('   Done.\n');

  // 2. Get all memories
  console.log('2. All stored memories:');
  const all = await memory.getAll({ userId: USER_ID });
  all.results.forEach((m, i) => console.log(`   [${i + 1}] ${m.memory}`));
  console.log();

  // 3. Update a memory
  if (all.results[0]?.id) {
    console.log('3. Updating first memory...');
    await memory.update(all.results[0].id, 'My name is Bhuvesh. I love TypeScript, Rust, and building AI apps.');
    const updated = await memory.get(all.results[0].id);
    console.log(`   Updated: ${updated?.memory}\n`);
  }

  // 4. Search (after update, so results reflect updated memory)
  console.log('4. Searching for "programming language preferences"...');
  const results = await memory.search('programming language preferences', { userId: USER_ID });
  results.results.forEach((m) => console.log(`   [score: ${m.score?.toFixed(3)}] ${m.memory}`));
  if (results.relations?.length) {
    console.log('   Graph relations:');
    results.relations.forEach((r) => console.log(`     ${r.source} -[${r.relationship}]-> ${r.target}`));
  }
  console.log();

  // 5. Delete all
  console.log('5. Cleaning up all memories...');
  await memory.deleteAll({ userId: USER_ID });
  const remaining = await memory.getAll({ userId: USER_ID });
  console.log(`   Memories remaining: ${remaining.results.length}\n`);

  console.log('=== Demo complete ===');
}

main().catch(console.error);
