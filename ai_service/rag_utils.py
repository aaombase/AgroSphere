"""
RAG Utility Functions
Handles document loading, chunking, and text processing
"""

import re
import hashlib
import uuid
import json
import xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter
from typing import List, Tuple

import fitz  # PyMuPDF
import pandas as pd


# Chunking configuration
PDF_CHUNK_CHARS = 1600  # 400 tokens
PDF_OVERLAP_CHARS = 200  # 50 tokens overlap
CSV_MAX_CHARS = 800  # 200 tokens


def count_tokens(text: str) -> int:
    """Estimate token count (1 token ≈ 4 chars)"""
    return max(1, len(text) // 4)


def chunk_text(text: str, chunk_chars: int, overlap_chars: int) -> List[str]:
    """
    Sentence-aware chunking - splits on sentence boundaries
    Never cuts mid-sentence
    """
    sentences = re.split(r'(?<=[.?!])\s+|\n{2,}', text.strip())
    sentences = [s.strip() for s in sentences if s.strip()]
    
    chunks, current, current_len = [], [], 0
    
    for sent in sentences:
        slen = len(sent)
        if current_len + slen + 1 > chunk_chars and current:
            chunk = ' '.join(current)
            if len(chunk) > 80:
                chunks.append(chunk)
            
            # Overlap handling
            overlap_buf, overlap_len = [], 0
            for s in reversed(current):
                if overlap_len + len(s) <= overlap_chars:
                    overlap_buf.insert(0, s)
                    overlap_len += len(s)
                else:
                    break
            current, current_len = overlap_buf, overlap_len
        
        current.append(sent)
        current_len += slen + 1
    
    if current:
        chunk = ' '.join(current)
        if len(chunk) > 80:
            chunks.append(chunk)
    
    return chunks


def chunk_id(text: str) -> str:
    """Generate deterministic ID from content"""
    digest = hashlib.sha256(text.encode('utf-8')).hexdigest()[:32]
    return str(uuid.UUID(digest))


def get_chunk_settings(content_type: str) -> Tuple[int, int]:
    """Get chunk size and overlap for content type"""
    if content_type == 'pdf_body':
        return PDF_CHUNK_CHARS, PDF_OVERLAP_CHARS
    else:  # csv_row, json_row, xml_node, txt_body
        return CSV_MAX_CHARS, 0


# ========== FILE READERS ==========

def read_pdf(path: str) -> List[Tuple[str, str]]:
    """Extract text from PDF"""
    doc = fitz.open(path)
    text = '\n'.join(page.get_text() for page in doc)
    doc.close()
    return [('pdf_body', text)]


def _df_to_texts(df: pd.DataFrame) -> List[Tuple[str, str]]:
    """Convert DataFrame to text chunks"""
    df.columns = df.columns.str.strip().str.lower()
    q_cols = ['question', 'query', 'q', 'farmer_query', 'input', 'prompt']
    a_cols = ['answer', 'response', 'a', 'expert_response', 'output', 'completion']
    
    q_col = next((c for c in q_cols if c in df.columns), None)
    a_col = next((c for c in a_cols if c in df.columns), None)
    
    results = []
    for _, row in df.iterrows():
        if q_col and a_col:
            q = str(row.get(q_col, '')).strip()
            a = str(row.get(a_col, '')).strip()
            if q and a and q != 'nan' and a != 'nan':
                results.append(('csv_row', f'Question: {q}\nAnswer: {a}'))
        else:
            parts = [f'{col}: {str(val).strip()}' for col, val in row.items()
                     if str(val).strip() not in ('', 'nan', 'None')]
            if parts:
                results.append(('csv_row', '\n'.join(parts)))
    
    return results


def _item_to_text(item):
    """Convert JSON item to text"""
    if isinstance(item, str):
        return item if len(item) > 20 else None
    
    if isinstance(item, dict):
        q = item.get('question') or item.get('input') or item.get('prompt') or ''
        a = item.get('answer') or item.get('output') or item.get('response') or ''
        if q and a:
            return f'Question: {str(q).strip()}\nAnswer: {str(a).strip()}'
        
        parts = [f'{k}: {str(v).strip()}' for k, v in item.items()
                 if str(v).strip() not in ('', 'None', 'nan') and not isinstance(v, (dict, list))]
        return '\n'.join(parts) if parts else None
    
    return None


def read_csv(path: str) -> List[Tuple[str, str]]:
    return _df_to_texts(pd.read_csv(path, on_bad_lines='skip'))


def read_txt(path: str) -> List[Tuple[str, str]]:
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        return [('txt_body', f.read())]


def read_json(path: str) -> List[Tuple[str, str]]:
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        data = json.load(f)
    
    items = data if isinstance(data, list) else []
    if isinstance(data, dict):
        for v in data.values():
            if isinstance(v, list):
                items.extend(v)
    
    return [('json_row', t) for item in items if (t := _item_to_text(item))]


def read_jsonl(path: str) -> List[Tuple[str, str]]:
    res = []
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                t = _item_to_text(json.loads(line))
                if t:
                    res.append(('json_row', t))
            except:
                continue
    return res


# Supported file types
SUPPORTED = {'.pdf', '.csv', '.txt', '.json', '.jsonl'}
READERS = {
    '.pdf': read_pdf,
    '.csv': read_csv,
    '.txt': read_txt,
    '.json': read_json,
    '.jsonl': read_jsonl,
}


def read_file(path: str) -> List[Tuple[str, str]]:
    """Read file and return list of (content_type, text) tuples"""
    r = READERS.get(Path(path).suffix.lower())
    return r(path) if r else []
