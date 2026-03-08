# mem0 Demo

A minimal TypeScript demo of [mem0](https://github.com/mem0ai/mem0) — a memory layer for AI apps. Uses the OSS (self-hosted) `Memory` class with OpenAI and Neo4j graph memory.

## What it demos

1. **Add** — store natural language memories for a user
2. **GetAll** — retrieve all stored memories
3. **Update** — edit a specific memory by ID
4. **Search** — semantic similarity search with scores + graph relations
5. **DeleteAll** — cleanup

## Stack

| Component | Provider |
|---|---|
| Embeddings | OpenAI `text-embedding-3-small` |
| LLM | OpenAI `gpt-4o-mini` |
| Vector store | In-memory (RAM, no persistence) |
| Graph store | Neo4j (via Docker) |
| History | SQLite (`memory.db`) |

## Prerequisites

- Node.js 18+
- Docker (for Neo4j)
- OpenAI API key

## Setup

**1. Install dependencies**

```bash
npm install
```

**2. Add your OpenAI API key**

```bash
cp .envrc.example .envrc
# Edit .envrc and set your key
source .envrc
```

**3. Start Neo4j**

```bash
docker run -d \
  --name mem0-neo4j \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/password123 \
  neo4j:latest
```

Wait ~10 seconds for it to boot.

**4. Run the demo**

```bash
npm start
```

## Viewing the graph

Open **http://localhost:7474** in your browser.

- Username: `neo4j`
- Password: `password123`

Run this Cypher query to see all nodes and relationships:

```cypher
MATCH (n)-[r]->(m) RETURN n, r, m
```

## Notes

- Vectors are in-memory only — lost on process exit. Swap `provider: 'memory'` for Qdrant or another vector DB if you need persistence.
- `memory.db` stores history (how memories changed over time) and is gitignored.
- The Neo4j container persists graph data across runs. To reset it: `docker rm -f mem0-neo4j` and rerun the docker command above.
