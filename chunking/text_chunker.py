import re
import math
from typing import List, Dict, Any, Optional
import tiktoken
import nltk
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.corpus import stopwords
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
except:
    pass

class TextChunker:
    """Advanced text chunking with multiple strategies"""
    
    def __init__(self):
        self.encoding = tiktoken.get_encoding("cl100k_base")  # GPT-4 encoding
        
    def chunk(self, text: str, strategy: str, **params) -> List[Dict[str, Any]]:
        """Main chunking method that delegates to specific strategies"""
        
        strategies = {
            "fixed": self._fixed_size_chunking,
            "sliding": self._sliding_window_chunking,
            "sentence": self._sentence_based_chunking,
            "paragraph": self._paragraph_based_chunking,
            "semantic": self._semantic_chunking,
            "regex": self._regex_chunking,
            "token": self._token_based_chunking,
            "recursive": self._recursive_chunking,
            "markdown": self._markdown_aware_chunking,
            "code": self._code_aware_chunking
        }
        
        if strategy not in strategies:
            raise ValueError(f"Unknown strategy: {strategy}")
            
        chunks = strategies[strategy](text, **params)
        
        # Add metadata to each chunk
        for i, chunk in enumerate(chunks):
            if isinstance(chunk, str):
                chunks[i] = {
                    "content": chunk,
                    "index": i,
                    "start_char": text.find(chunk),
                    "end_char": text.find(chunk) + len(chunk),
                    "length": len(chunk),
                    "token_count": len(self.encoding.encode(chunk)),
                    "word_count": len(chunk.split())
                }
            else:
                chunk.update({
                    "index": i,
                    "length": len(chunk["content"]),
                    "token_count": len(self.encoding.encode(chunk["content"])),
                    "word_count": len(chunk["content"].split())
                })
                
        return chunks
    
    def _fixed_size_chunking(self, text: str, chunk_size: int = 1000, overlap: int = 100) -> List[str]:
        """Fixed-size character chunking with overlap"""
        chunks = []
        start = 0
        
        while start < len(text):
            end = start + chunk_size
            chunk = text[start:end]
            chunks.append(chunk)
            start = end - overlap
            
        return chunks
    
    def _sliding_window_chunking(self, text: str, window_size: int = 500, stride: int = 250) -> List[str]:
        """Sliding window chunking"""
        chunks = []
        words = text.split()
        
        for i in range(0, len(words), stride):
            window = words[i:i + window_size]
            if window:
                chunks.append(" ".join(window))
                
        return chunks
    
    def _sentence_based_chunking(self, text: str, sentences_per_chunk: int = 5, overlap_sentences: int = 1) -> List[str]:
        """Sentence-based chunking"""
        sentences = sent_tokenize(text)
        chunks = []
        
        for i in range(0, len(sentences), sentences_per_chunk - overlap_sentences):
            chunk_sentences = sentences[i:i + sentences_per_chunk]
            if chunk_sentences:
                chunks.append(" ".join(chunk_sentences))
                
        return chunks
    
    def _paragraph_based_chunking(self, text: str, paragraphs_per_chunk: int = 2) -> List[str]:
        """Paragraph-based chunking"""
        paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
        chunks = []
        
        for i in range(0, len(paragraphs), paragraphs_per_chunk):
            chunk_paragraphs = paragraphs[i:i + paragraphs_per_chunk]
            if chunk_paragraphs:
                chunks.append("\n\n".join(chunk_paragraphs))
                
        return chunks
    
    def _semantic_chunking(self, text: str, similarity_threshold: float = 0.7, min_chunk_size: int = 100) -> List[Dict[str, Any]]:
        """Semantic chunking based on sentence similarity"""
        sentences = sent_tokenize(text)
        
        if len(sentences) < 2:
            return [{"content": text, "similarity_score": 1.0}]
        
        # Calculate sentence embeddings using TF-IDF
        vectorizer = TfidfVectorizer(stop_words='english', max_features=1000)
        
        try:
            sentence_vectors = vectorizer.fit_transform(sentences)
            similarities = cosine_similarity(sentence_vectors[:-1], sentence_vectors[1:])
        except:
            # Fallback to simple chunking if TF-IDF fails
            return self._sentence_based_chunking(text, sentences_per_chunk=3)
        
        # Find break points based on similarity
        break_points = [0]
        for i, sim in enumerate(similarities.diagonal()):
            if sim < similarity_threshold:
                break_points.append(i + 1)
        break_points.append(len(sentences))
        
        chunks = []
        for i in range(len(break_points) - 1):
            start_idx = break_points[i]
            end_idx = break_points[i + 1]
            chunk_sentences = sentences[start_idx:end_idx]
            content = " ".join(chunk_sentences)
            
            if len(content) >= min_chunk_size:
                avg_similarity = np.mean(similarities.diagonal()[start_idx:end_idx-1]) if end_idx > start_idx + 1 else 1.0
                chunks.append({
                    "content": content,
                    "similarity_score": float(avg_similarity),
                    "sentence_count": len(chunk_sentences)
                })
        
        return chunks
    
    def _regex_chunking(self, text: str, pattern: str = r'\n\s*\n', min_chunk_size: int = 50) -> List[str]:
        """Regex-based chunking"""
        chunks = re.split(pattern, text)
        return [chunk.strip() for chunk in chunks if len(chunk.strip()) >= min_chunk_size]
    
    def _token_based_chunking(self, text: str, max_tokens: int = 500, overlap_tokens: int = 50) -> List[str]:
        """Token-based chunking using tiktoken"""
        tokens = self.encoding.encode(text)
        chunks = []
        
        start = 0
        while start < len(tokens):
            end = start + max_tokens
            chunk_tokens = tokens[start:end]
            chunk_text = self.encoding.decode(chunk_tokens)
            chunks.append(chunk_text)
            start = end - overlap_tokens
            
        return chunks
    
    def _recursive_chunking(self, text: str, max_size: int = 1000, separators: List[str] = None) -> List[str]:
        """Recursive chunking with multiple separators"""
        if separators is None:
            separators = ["\n\n", "\n", ". ", " "]
        
        def _split_text(text: str, separators: List[str]) -> List[str]:
            if not separators or len(text) <= max_size:
                return [text]
            
            separator = separators[0]
            splits = text.split(separator)
            
            chunks = []
            current_chunk = ""
            
            for split in splits:
                if len(current_chunk + separator + split) <= max_size:
                    current_chunk += (separator if current_chunk else "") + split
                else:
                    if current_chunk:
                        chunks.append(current_chunk)
                    
                    if len(split) > max_size:
                        # Recursively split large chunks
                        sub_chunks = _split_text(split, separators[1:])
                        chunks.extend(sub_chunks)
                        current_chunk = ""
                    else:
                        current_chunk = split
            
            if current_chunk:
                chunks.append(current_chunk)
                
            return chunks
        
        return _split_text(text, separators)
    
    def _markdown_aware_chunking(self, text: str, respect_headers: bool = True) -> List[Dict[str, Any]]:
        """Markdown-aware chunking that respects structure"""
        lines = text.split('\n')
        chunks = []
        current_chunk = []
        current_header = None
        header_level = 0
        
        for line in lines:
            # Check if line is a header
            if line.strip().startswith('#') and respect_headers:
                # Save current chunk if it exists
                if current_chunk:
                    chunks.append({
                        "content": '\n'.join(current_chunk),
                        "header": current_header,
                        "header_level": header_level,
                        "type": "content"
                    })
                    current_chunk = []
                
                # Start new header section
                header_match = re.match(r'^(#+)\s*(.+)', line.strip())
                if header_match:
                    header_level = len(header_match.group(1))
                    current_header = header_match.group(2)
                    current_chunk.append(line)
            else:
                current_chunk.append(line)
        
        # Add final chunk
        if current_chunk:
            chunks.append({
                "content": '\n'.join(current_chunk),
                "header": current_header,
                "header_level": header_level,
                "type": "content"
            })
        
        return chunks
    
    def _code_aware_chunking(self, text: str, language: str = "python") -> List[Dict[str, Any]]:
        """Code-aware chunking that respects function/class boundaries"""
        lines = text.split('\n')
        chunks = []
        current_chunk = []
        current_function = None
        indent_level = 0
        
        for line in lines:
            stripped = line.strip()
            
            # Detect function/class definitions (Python example)
            if language.lower() == "python":
                if stripped.startswith(('def ', 'class ', 'async def ')):
                    # Save current chunk if it exists
                    if current_chunk:
                        chunks.append({
                            "content": '\n'.join(current_chunk),
                            "function": current_function,
                            "type": "code_block"
                        })
                        current_chunk = []
                    
                    # Start new function/class
                    current_function = stripped.split('(')[0].replace('def ', '').replace('class ', '').replace('async ', '').strip()
                    indent_level = len(line) - len(line.lstrip())
                    current_chunk.append(line)
                elif line.strip() == "" or len(line) - len(line.lstrip()) > indent_level:
                    current_chunk.append(line)
                else:
                    # Function ended
                    if current_chunk:
                        chunks.append({
                            "content": '\n'.join(current_chunk),
                            "function": current_function,
                            "type": "code_block"
                        })
                        current_chunk = [line]
                        current_function = None
            else:
                current_chunk.append(line)
        
        # Add final chunk
        if current_chunk:
            chunks.append({
                "content": '\n'.join(current_chunk),
                "function": current_function,
                "type": "code_block"
            })
        
        return chunks
    
    def calculate_stats(self, chunks: List[Dict[str, Any]], original_text: str) -> Dict[str, Any]:
        """Calculate comprehensive statistics for chunks"""
        if not chunks:
            return {}
        
        chunk_lengths = [chunk.get("length", len(chunk.get("content", ""))) for chunk in chunks]
        token_counts = [chunk.get("token_count", 0) for chunk in chunks]
        word_counts = [chunk.get("word_count", 0) for chunk in chunks]
        
        return {
            "total_chunks": len(chunks),
            "total_characters": sum(chunk_lengths),
            "total_tokens": sum(token_counts),
            "total_words": sum(word_counts),
            "average_chunk_length": np.mean(chunk_lengths),
            "median_chunk_length": np.median(chunk_lengths),
            "min_chunk_length": min(chunk_lengths),
            "max_chunk_length": max(chunk_lengths),
            "std_chunk_length": np.std(chunk_lengths),
            "average_tokens_per_chunk": np.mean(token_counts),
            "average_words_per_chunk": np.mean(word_counts),
            "compression_ratio": len(original_text) / sum(chunk_lengths) if sum(chunk_lengths) > 0 else 1.0,
            "coverage_ratio": sum(chunk_lengths) / len(original_text) if len(original_text) > 0 else 0.0
        }
    
    def get_available_strategies(self) -> Dict[str, Dict[str, Any]]:
        """Get information about available chunking strategies"""
        return {
            "fixed": {
                "name": "Fixed Size",
                "description": "Split text into fixed-size chunks with optional overlap",
                "parameters": {
                    "chunk_size": {"type": "int", "default": 1000, "description": "Size of each chunk in characters"},
                    "overlap": {"type": "int", "default": 100, "description": "Overlap between chunks in characters"}
                }
            },
            "sliding": {
                "name": "Sliding Window",
                "description": "Create overlapping windows of fixed word count",
                "parameters": {
                    "window_size": {"type": "int", "default": 500, "description": "Number of words per window"},
                    "stride": {"type": "int", "default": 250, "description": "Step size between windows"}
                }
            },
            "sentence": {
                "name": "Sentence-based",
                "description": "Group sentences into chunks",
                "parameters": {
                    "sentences_per_chunk": {"type": "int", "default": 5, "description": "Number of sentences per chunk"},
                    "overlap_sentences": {"type": "int", "default": 1, "description": "Sentence overlap between chunks"}
                }
            },
            "paragraph": {
                "name": "Paragraph-based",
                "description": "Group paragraphs into chunks",
                "parameters": {
                    "paragraphs_per_chunk": {"type": "int", "default": 2, "description": "Number of paragraphs per chunk"}
                }
            },
            "semantic": {
                "name": "Semantic",
                "description": "Split based on semantic similarity between sentences",
                "parameters": {
                    "similarity_threshold": {"type": "float", "default": 0.7, "description": "Similarity threshold for splits"},
                    "min_chunk_size": {"type": "int", "default": 100, "description": "Minimum chunk size in characters"}
                }
            },
            "regex": {
                "name": "Regex-based",
                "description": "Split using regular expressions",
                "parameters": {
                    "pattern": {"type": "str", "default": r'\n\s*\n', "description": "Regex pattern for splitting"},
                    "min_chunk_size": {"type": "int", "default": 50, "description": "Minimum chunk size in characters"}
                }
            },
            "token": {
                "name": "Token-based",
                "description": "Split based on token count (tiktoken encoding)",
                "parameters": {
                    "max_tokens": {"type": "int", "default": 500, "description": "Maximum tokens per chunk"},
                    "overlap_tokens": {"type": "int", "default": 50, "description": "Token overlap between chunks"}
                }
            },
            "recursive": {
                "name": "Recursive",
                "description": "Recursively split using multiple separators",
                "parameters": {
                    "max_size": {"type": "int", "default": 1000, "description": "Maximum chunk size in characters"},
                    "separators": {"type": "list", "default": ["\\n\\n", "\\n", ". ", " "], "description": "List of separators to try"}
                }
            },
            "markdown": {
                "name": "Markdown-aware",
                "description": "Respect markdown structure and headers",
                "parameters": {
                    "respect_headers": {"type": "bool", "default": True, "description": "Whether to respect header boundaries"}
                }
            },
            "code": {
                "name": "Code-aware",
                "description": "Respect code structure (functions, classes)",
                "parameters": {
                    "language": {"type": "str", "default": "python", "description": "Programming language for structure detection"}
                }
            }
        }
