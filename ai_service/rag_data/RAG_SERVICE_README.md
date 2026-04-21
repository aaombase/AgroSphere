# 🧠 RAG Service - Agricultural AI Assistant

## Overview

The RAG (Retrieval-Augmented Generation) service provides an AI-powered agricultural assistant that answers farmer queries using a knowledge base of agricultural documents.

## Architecture

```
User Query
    ↓
Embedding Model (sentence-transformers)
    ↓
FAISS Vector Search
    ↓
Retrieve Top-K Relevant Chunks
    ↓
LLM (Groq/Local) + Context
    ↓
Answer with Sources
```

## Setup

### 1. Install Dependencies

```bash
pip install sentence-transformers faiss-cpu PyMuPDF groq
```

### 2. Add Documents

Place your agricultural documents in:

```
ai_service/rag_data/documents/
```

Supported formats:

- PDF (.pdf)
- Text (.txt)
- CSV (.csv) - Q&A format
- JSON (.json, .jsonl)

### 3. Ingest Documents

```python
from ai_service.rag_service import RAGService

service = RAGService()
service.ingest_documents(force_rebuild=True)
```

This will:

- Load all documents
- Chunk them intelligently (sentence-aware)
- Create embeddings
- Build FAISS index
- Save to `vector_store/`

### 4. Query the Assistant

```python
result = service.answer_query(
    query="What is the ideal soil pH for wheat?",
    language="en"
)

print(result['answer'])
print(result['sources'])
```

## API Usage

### Endpoint

```
POST /api/v1/assistant/query
```

### Request

```json
{
  "query": "What fertilizer should I use for wheat?",
  "language": "en"
}
```

### Response

```json
{
  "success": true,
  "query": "What fertilizer should I use for wheat?",
  "answer": "For wheat cultivation, use NPK fertilizer...",
  "sources": [
    {
      "source": "wheat_cultivation_guide.pdf",
      "score": 0.8542,
      "tokens": 387
    }
  ],
  "context_used": true
}
```

## Supported Languages

- `en` - English
- `hi` - Hindi (हिंदी)
- `mr` - Marathi (मराठी)

## Configuration

### Chunking Settings

- **PDF**: 1600 chars (~400 tokens) with 200 char overlap
- **CSV/Text**: 800 chars (~200 tokens), no overlap
- Sentence-aware splitting (never cuts mid-sentence)

### Embedding Model

- Default: `sentence-transformers/all-MiniLM-L6-v2`
- Dimension: 384
- Fast and efficient for semantic search

### Vector Store

- FAISS IndexFlatIP (cosine similarity)
- Local storage (no cloud dependency)
- Files:
  - `vector_store/index.faiss` - Vector index
  - `vector_store/metadata.pkl` - Document metadata

## Document Format Guidelines

### PDF

Any agricultural PDF document. Will be automatically chunked.

### CSV (Q&A Format)

```csv
question,answer
"What is NPK?","NPK stands for Nitrogen, Phosphorus, and Potassium..."
"How to control aphids?","Use neem oil spray or introduce ladybugs..."
```

### Text Files

Plain text agricultural guides, manuals, or articles.

### JSON

```json
[
  {
    "question": "What is crop rotation?",
    "answer": "Crop rotation is the practice of growing different crops..."
  }
]
```

## Performance

### Ingestion

- ~1000 chunks/minute (embedding)
- Depends on document size and CPU

### Query

- <100ms for vector search
- +1-3s for LLM generation (if using Groq)
- Total: <3s end-to-end

## LLM Configuration

### Option 1: Groq (Recommended)

```bash
export GROQ_API_KEY="your_groq_api_key"
```

Fast, free tier available, good quality.

### Option 2: Local LLM (Ollama)

```python
# Modify rag_service.py to use Ollama
# Install: curl https://ollama.ai/install.sh | sh
# Run: ollama run llama2
```

### Option 3: No LLM (Context Only)

If no LLM is configured, the service returns relevant context chunks without generation.

## Testing

### Test Queries

1. "What is the ideal soil pH for wheat?"
2. "How to treat leaf blight in rice?"
3. "When should I irrigate tomato crop?"
4. "What fertilizer should I use for onion?"
5. "How to control pests in cotton?"

### Test Script

```python
from ai_service.rag_service import answer_farmer_query

queries = [
    "What is the ideal soil pH for wheat?",
    "How to treat leaf blight in rice?",
    "When should I irrigate tomato crop?"
]

for q in queries:
    result = answer_farmer_query(q, language="en")
    print(f"\nQ: {q}")
    print(f"A: {result['answer']}")
    print(f"Sources: {len(result['sources'])}")
```

## Troubleshooting

### Issue: "Index not loaded"

**Solution**: Run `service.ingest_documents()` first

### Issue: "No documents found"

**Solution**: Add documents to `ai_service/rag_data/documents/`

### Issue: "No relevant information found"

**Solution**:

- Check if documents are ingested
- Try different query phrasing
- Add more relevant documents

### Issue: Slow queries

**Solution**:

- Reduce `top_k` (default: 5)
- Use faster LLM
- Check CPU usage

## Storage Requirements

### Per 1000 Chunks

- Embeddings: ~1.5 MB (384 dims × 4 bytes × 1000)
- Metadata: ~0.5 MB
- Total: ~2 MB per 1000 chunks

### Example

- 50 PDFs × 400 chunks = 20,000 chunks
- Storage: ~40 MB
- Very efficient!

## Integration with Main API

The RAG service is automatically integrated into the main FastAPI application:

```python
# In api/main.py
from ai_service.rag_service import get_rag_service

@app.post("/api/v1/assistant/query")
async def query_agricultural_assistant(request: RAGQueryRequest):
    rag_service = get_rag_service()
    result = rag_service.answer_query(...)
    return result
```

## Future Enhancements

1. **Hybrid Search**: Combine dense + sparse vectors (BM25)
2. **Reranking**: Add cross-encoder for better relevance
3. **Caching**: Cache frequent queries
4. **Feedback Loop**: Learn from user feedback
5. **Multi-modal**: Support images in documents
6. **Real-time Updates**: Hot-reload new documents

## Credits

- Embedding: sentence-transformers
- Vector Store: FAISS (Facebook AI)
- LLM: Groq / Ollama
- PDF Parsing: PyMuPDF

---

**Status**: ✅ Production Ready  
**Version**: 1.0.0  
**Last Updated**: February 2026
