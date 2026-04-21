"""
RAG Service for Agricultural Q&A
Uses Qdrant Cloud for vector storage and Groq for LLM inference
"""

import os
from pathlib import Path
from typing import List, Dict, Optional
from collections import Counter
import hashlib

from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import SparseVector, PointStruct, Prefetch, QueryRequest, FusionQuery, Fusion

# Use absolute import instead of relative
try:
    from rag_utils import (
        read_file, chunk_text, get_chunk_settings, chunk_id,
        count_tokens, SUPPORTED
    )
except ImportError:
    # Fallback for when running from different directory
    import sys
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).parent))
    from rag_utils import (
        read_file, chunk_text, get_chunk_settings, chunk_id,
        count_tokens, SUPPORTED
    )


class RAGService:
    def __init__(
        self,
        qdrant_url: str = None,
        qdrant_api_key: str = None,
        collection_name: str = "agri_data",
        embed_model: str = "sentence-transformers/all-MiniLM-L6-v2",
        top_k: int = 5
    ):
        # Get credentials from environment or use provided
        self.qdrant_url = qdrant_url or os.getenv('QDRANT_URL')
        self.qdrant_api_key = qdrant_api_key or os.getenv('QDRANT_API_KEY')
        
        if not self.qdrant_url or not self.qdrant_api_key:
            raise ValueError("QDRANT_URL and QDRANT_API_KEY must be provided via environment variables or parameters")
        
        self.collection_name = collection_name
        self.embed_model_name = embed_model
        self.top_k = top_k
        
        # Initialize embedding model
        print(f"Loading embedding model: {embed_model}")
        self.embedder = SentenceTransformer(embed_model)
        self.embed_dim = self.embedder.get_sentence_embedding_dimension()
        print(f"Embedding dimension: {self.embed_dim}")
        
        # Connect to Qdrant Cloud
        print(f"Connecting to Qdrant Cloud...")
        self.qdrant = QdrantClient(
            url=self.qdrant_url,
            api_key=self.qdrant_api_key,
            timeout=60
        )
        
        # Verify connection
        try:
            info = self.qdrant.get_collection(self.collection_name)
            print(f"Connected to Qdrant | Collection: {self.collection_name} | Points: {info.points_count}")
        except Exception as e:
            print(f"Warning: Could not connect to Qdrant collection: {e}")
            print("The collection may not exist yet. You can create it via Qdrant Cloud UI.")
    
    def make_sparse_vector(self, text: str):
        """Create sparse vector for hybrid search (same as notebook)"""
        tokens = text.lower().split()
        stopwords = {'the','a','an','and','or','but','in','on','at','to','for',
                     'of','with','is','was','are','were','be','been','by','from',
                     'that','this','it','as','not','have','has','had','they','we'}
        tokens = [t for t in tokens if t not in stopwords and len(t) > 2]
        if not tokens:
            return [0], [1.0]
        tf = Counter(tokens)
        total = len(tokens)
        idx_val = {}
        for token, count in tf.items():
            idx = int(hashlib.md5(token.encode()).hexdigest(), 16) % 30000
            idx_val[idx] = idx_val.get(idx, 0.0) + count / total
        return list(idx_val.keys()), [round(v, 6) for v in idx_val.values()]
    
    def search(self, query: str, top_k: Optional[int] = None) -> List[Dict]:
        """
        Search for relevant documents using hybrid search (dense + sparse vectors with RRF fusion)
        Same approach as the notebook for consistent results
        
        Args:
            query: Search query
            top_k: Number of results (default: self.top_k)
        
        Returns:
            List of dicts with text, source, score, etc.
        """
        if top_k is None:
            top_k = self.top_k
        
        # Create dense vector
        dense_vec = self.embedder.encode(query).tolist()
        
        # Create sparse vector for keyword matching
        sparse_idx, sparse_val = self.make_sparse_vector(query)
        
        # Hybrid search with RRF fusion (same as notebook)
        try:
            results = self.qdrant.query_points(
                collection_name=self.collection_name,
                prefetch=[
                    Prefetch(query=dense_vec, using='dense', limit=top_k*2),
                    Prefetch(
                        query=SparseVector(indices=sparse_idx, values=sparse_val),
                        using='sparse',
                        limit=top_k*2
                    ),
                ],
                query=FusionQuery(fusion=Fusion.RRF),  # Reciprocal Rank Fusion
                limit=top_k,
                with_payload=True,
            )
        except Exception as e:
            print(f"Error querying Qdrant: {e}")
            # Fallback to dense-only search if hybrid fails
            try:
                results = self.qdrant.search(
                    collection_name=self.collection_name,
                    query_vector=("dense", dense_vec),
                    limit=top_k,
                    with_payload=True,
                )
            except Exception as e2:
                print(f"Fallback search also failed: {e2}")
                return []
        
        if not results or not results.points:
            return []
        
        # Format results
        formatted_results = []
        for hit in results.points:
            formatted_results.append({
                'text': hit.payload.get('text', ''),
                'source': hit.payload.get('source', '?'),
                'score': hit.score,
                'token_est': hit.payload.get('token_est', '?'),
                'file_type': hit.payload.get('file_type', '?'),
                'content_type': hit.payload.get('content_type', '?'),
            })
        
        return formatted_results
    
    def answer_query(
        self,
        query: str,
        llm_client=None,
        model: str = "openai/gpt-oss-120b",
        language: str = "en"
    ) -> Dict:
        """
        Answer a query using RAG (same approach as notebook)
        
        Args:
            query: User question
            llm_client: Groq client or similar (optional)
            model: LLM model name
            language: Response language (en, hi, mr)
        
        Returns:
            Dict with answer, sources, etc.
        """
        # Search for relevant context
        results = self.search(query, top_k=self.top_k)
        
        if not results:
            return {
                'answer': 'No relevant information found in the knowledge base.',
                'sources': [],
                'context_used': False
            }
        
        # Build context (same format as notebook)
        context = '\n\n'.join([
            f'[Source {i+1}: {r["source"]}]\n{r["text"]}'
            for i, r in enumerate(results)
        ])
        
        # Prepare sources
        sources = [{
            'source': r['source'],
            'score': round(r['score'], 4),
            'tokens': r['token_est']
        } for r in results]
        
        # If no LLM client, return context only
        if llm_client is None:
            return {
                'answer': f"Context found (no LLM configured):\n\n{context[:500]}...",
                'sources': sources,
                'context_used': True
            }
        
        # Language-specific system prompt (same as notebook)
        if language == "hi":
            system_prompt = (
                "आप भारतीय किसानों के लिए एक विशेषज्ञ कृषि सलाहकार हैं। "
                "केवल दिए गए संदर्भ का उपयोग करके उत्तर दें। "
                "यदि संदर्भ अपर्याप्त है, तो स्पष्ट रूप से कहें। "
                "सटीक और व्यावहारिक रहें। हिंदी में उत्तर दें।"
            )
        elif language == "mr":
            system_prompt = (
                "तुम्ही भारतीय शेतकऱ्यांसाठी तज्ञ कृषी सल्लागार आहात. "
                "फक्त दिलेल्या संदर्भाचा वापर करून उत्तर द्या. "
                "जर संदर्भ अपुरा असेल तर स्पष्टपणे सांगा. "
                "अचूक आणि व्यावहारिक रहा. मराठीत उत्तर द्या."
            )
        else:
            system_prompt = (
                "You are an expert agricultural advisor for Indian farmers. "
                "Answer using ONLY the provided context. "
                "If context is insufficient, say so clearly. "
                "Be precise and practical."
            )
        
        # Call LLM (same as notebook)
        try:
            resp = llm_client.chat.completions.create(
                model=model,
                messages=[
                    {'role': 'system', 'content': system_prompt},
                    {'role': 'user', 'content': f'CONTEXT:\n{context}\n\nQUESTION: {query}'}
                ],
                temperature=0.2,
                max_tokens=1024,
            )
            answer = resp.choices[0].message.content
        except Exception as e:
            answer = f"Error calling LLM: {str(e)}"
        
        return {
            'answer': answer,
            'sources': sources,
            'context_used': True
        }


# Global instance
_rag_service = None


def get_rag_service() -> RAGService:
    """Get or create global RAG service instance"""
    global _rag_service
    if _rag_service is None:
        _rag_service = RAGService()
    return _rag_service


def answer_farmer_query(query: str, language: str = "en", llm_client=None) -> Dict:
    """
    Convenience function to answer a farmer's query
    
    Args:
        query: Farmer's question
        language: Response language (en, hi, mr)
        llm_client: Optional Groq client
    
    Returns:
        Dict with answer and sources
    """
    service = get_rag_service()
    return service.answer_query(query, llm_client=llm_client, language=language)


if __name__ == "__main__":
    # Test connection
    service = RAGService()
    
    # Test query
    result = service.answer_query("What is the ideal soil pH for wheat?")
    print("\n" + "="*60)
    print("TEST QUERY")
    print("="*60)
    print(f"Answer: {result['answer']}")
    print(f"\nSources: {len(result['sources'])}")
    for s in result['sources']:
        print(f"  - {s['source']} (score: {s['score']})")
