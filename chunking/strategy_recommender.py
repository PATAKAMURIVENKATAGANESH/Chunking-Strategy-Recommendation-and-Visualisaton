from typing import Dict, Any, List, Optional
import re
import numpy as np
from collections import Counter
import math

class StrategyRecommender:
    """ML-driven chunking strategy recommendation system"""
    
    def __init__(self):
        # Strategy performance weights based on document characteristics
        self.strategy_weights = {
            "academic": {
                "semantic": 0.9,
                "paragraph": 0.8,
                "sentence": 0.7,
                "recursive": 0.6,
                "fixed": 0.4
            },
            "code": {
                "code": 0.95,
                "recursive": 0.8,
                "regex": 0.7,
                "fixed": 0.5,
                "token": 0.6
            },
            "markdown": {
                "markdown": 0.9,
                "paragraph": 0.8,
                "recursive": 0.7,
                "semantic": 0.6,
                "sentence": 0.5
            },
            "narrative": {
                "semantic": 0.85,
                "sentence": 0.8,
                "paragraph": 0.7,
                "sliding": 0.6,
                "fixed": 0.5
            },
            "technical": {
                "recursive": 0.85,
                "semantic": 0.8,
                "paragraph": 0.7,
                "token": 0.7,
                "fixed": 0.6
            },
            "conversational": {
                "sentence": 0.85,
                "paragraph": 0.8,
                "sliding": 0.7,
                "semantic": 0.6,
                "fixed": 0.5
            }
        }
        
        # Use case specific adjustments
        self.use_case_adjustments = {
            "rag": {
                "semantic": 0.2,
                "token": 0.15,
                "recursive": 0.1
            },
            "summarization": {
                "paragraph": 0.2,
                "semantic": 0.15,
                "sentence": 0.1
            },
            "qa": {
                "semantic": 0.25,
                "sentence": 0.15,
                "token": 0.1
            },
            "search": {
                "token": 0.2,
                "semantic": 0.15,
                "fixed": 0.1
            },
            "general": {
                "recursive": 0.1,
                "semantic": 0.05
            }
        }
    
    def recommend(self, text: str, document_type: Optional[str] = None, 
                  use_case: str = "general", analysis: Optional[Dict] = None) -> Dict[str, Any]:
        """Generate ML-driven recommendation for chunking strategy"""
        
        # Analyze document if analysis not provided
        if analysis is None:
            from utils.document_analyzer import DocumentAnalyzer
            analyzer = DocumentAnalyzer()
            analysis = analyzer.analyze(text)
        
        # Detect document type if not provided
        if document_type is None:
            document_type = self._detect_document_type(text, analysis)
        
        # Calculate base scores
        base_scores = self._calculate_base_scores(analysis, document_type)
        
        # Apply use case adjustments
        adjusted_scores = self._apply_use_case_adjustments(base_scores, use_case)
        
        # Get top recommendations
        recommendations = self._rank_strategies(adjusted_scores, analysis)
        
        # Generate optimal parameters
        optimal_params = self._generate_optimal_parameters(
            recommendations[0]["strategy"], analysis, use_case
        )
        
        return {
            "primary_strategy": recommendations[0]["strategy"],
            "parameters": optimal_params,
            "confidence": recommendations[0]["score"],
            "alternatives": recommendations[1:4],  # Top 3 alternatives
            "reasoning": self._generate_reasoning(
                recommendations[0]["strategy"], document_type, use_case, analysis
            ),
            "document_type": document_type,
            "use_case": use_case
        }
    
    def _detect_document_type(self, text: str, analysis: Dict) -> str:
        """Detect document type based on content analysis"""
        
        # Code detection
        code_indicators = [
            r'def\s+\w+\s*\(',  # Python functions
            r'function\s+\w+\s*\(',  # JavaScript functions
            r'class\s+\w+\s*[\{\:]',  # Class definitions
            r'import\s+\w+',  # Import statements
            r'#include\s*<',  # C++ includes
            r'public\s+class',  # Java classes
            r'namespace\s+\w+',  # C# namespaces
        ]
        
        code_score = sum(1 for pattern in code_indicators if re.search(pattern, text, re.IGNORECASE))
        
        # Markdown detection
        markdown_indicators = [
            r'^#{1,6}\s+',  # Headers
            r'\*\*.*?\*\*',  # Bold
            r'\*.*?\*',  # Italic
            r'```.*?```',  # Code blocks
            r'\[.*?\]\(.*?\)',  # Links
            r'^\s*[-*+]\s+',  # Lists
        ]
        
        markdown_score = sum(1 for pattern in markdown_indicators 
                           if re.search(pattern, text, re.MULTILINE))
        
        # Academic detection
        academic_indicators = [
            r'\babstract\b',
            r'\bintroduction\b',
            r'\bmethodology\b',
            r'\bresults\b',
            r'\bconclusion\b',
            r'\breferences\b',
            r'\bcitation\b',
            r'\bfigure\s+\d+',
            r'\btable\s+\d+'
        ]
        
        academic_score = sum(1 for pattern in academic_indicators 
                           if re.search(pattern, text, re.IGNORECASE))
        
        # Calculate scores
        total_words = analysis.get("word_count", 1)
        code_ratio = code_score / max(total_words / 100, 1)
        markdown_ratio = markdown_score / max(total_words / 100, 1)
        academic_ratio = academic_score / max(total_words / 100, 1)
        
        # Determine document type
        if code_ratio > 0.1:
            return "code"
        elif markdown_ratio > 0.05:
            return "markdown"
        elif academic_ratio > 0.02:
            return "academic"
        elif analysis.get("avg_sentence_length", 0) > 25:
            return "technical"
        elif analysis.get("dialogue_ratio", 0) > 0.1:
            return "conversational"
        else:
            return "narrative"
    
    def _calculate_base_scores(self, analysis: Dict, document_type: str) -> Dict[str, float]:
        """Calculate base scores for each strategy"""
        
        # Get strategy weights for document type
        weights = self.strategy_weights.get(document_type, self.strategy_weights["narrative"])
        
        # Document characteristics
        doc_length = analysis.get("char_count", 0)
        sentence_count = analysis.get("sentence_count", 0)
        paragraph_count = analysis.get("paragraph_count", 0)
        avg_sentence_length = analysis.get("avg_sentence_length", 0)
        
        # Calculate adjusted scores based on document characteristics
        scores = {}
        
        for strategy, base_weight in weights.items():
            score = base_weight
            
            # Length-based adjustments
            if doc_length > 50000:  # Very long document
                if strategy in ["semantic", "recursive"]:
                    score += 0.1
                elif strategy in ["fixed", "token"]:
                    score += 0.05
            elif doc_length < 1000:  # Short document
                if strategy in ["sentence", "paragraph"]:
                    score += 0.1
                elif strategy in ["semantic", "recursive"]:
                    score -= 0.1
            
            # Sentence length adjustments
            if avg_sentence_length > 30:  # Long sentences
                if strategy in ["sentence", "semantic"]:
                    score += 0.1
            elif avg_sentence_length < 15:  # Short sentences
                if strategy in ["fixed", "sliding"]:
                    score += 0.05
            
            # Paragraph structure adjustments
            if paragraph_count > 0:
                avg_para_length = doc_length / paragraph_count
                if avg_para_length > 500:  # Long paragraphs
                    if strategy == "paragraph":
                        score += 0.1
                elif avg_para_length < 100:  # Short paragraphs
                    if strategy in ["sentence", "fixed"]:
                        score += 0.05
            
            scores[strategy] = max(0.0, min(1.0, score))  # Clamp between 0 and 1
        
        return scores
    
    def _apply_use_case_adjustments(self, base_scores: Dict[str, float], use_case: str) -> Dict[str, float]:
        """Apply use case specific adjustments"""
        
        adjustments = self.use_case_adjustments.get(use_case, {})
        adjusted_scores = base_scores.copy()
        
        for strategy, adjustment in adjustments.items():
            if strategy in adjusted_scores:
                adjusted_scores[strategy] += adjustment
                adjusted_scores[strategy] = max(0.0, min(1.0, adjusted_scores[strategy]))
        
        return adjusted_scores
    
    def _rank_strategies(self, scores: Dict[str, float], analysis: Dict) -> List[Dict[str, Any]]:
        """Rank strategies by score"""
        
        ranked = []
        for strategy, score in sorted(scores.items(), key=lambda x: x[1], reverse=True):
            ranked.append({
                "strategy": strategy,
                "score": round(score, 3),
                "confidence": self._calculate_confidence(score, analysis)
            })
        
        return ranked
    
    def _calculate_confidence(self, score: float, analysis: Dict) -> float:
        """Calculate confidence level for recommendation"""
        
        # Base confidence from score
        confidence = score
        
        # Adjust based on document characteristics
        doc_length = analysis.get("char_count", 0)
        
        if doc_length > 1000:  # More data = higher confidence
            confidence += 0.1
        elif doc_length < 500:  # Less data = lower confidence
            confidence -= 0.1
        
        # Factor in text complexity
        complexity = analysis.get("complexity_score", 0.5)
        if complexity > 0.7:
            confidence -= 0.05  # Complex text = slightly lower confidence
        
        return max(0.0, min(1.0, confidence))
    
    def _generate_optimal_parameters(self, strategy: str, analysis: Dict, use_case: str) -> Dict[str, Any]:
        """Generate optimal parameters for recommended strategy"""
        
        doc_length = analysis.get("char_count", 0)
        avg_sentence_length = analysis.get("avg_sentence_length", 20)
        paragraph_count = analysis.get("paragraph_count", 1)
        
        params = {}
        
        if strategy == "fixed":
            # Base chunk size on document length and use case
            if use_case == "rag":
                base_size = 1000
            elif use_case == "summarization":
                base_size = 2000
            else:
                base_size = min(1500, max(500, doc_length // 20))
            
            params = {
                "chunk_size": base_size,
                "overlap": max(50, base_size // 10)
            }
        
        elif strategy == "sentence":
            sentences_per_chunk = max(3, min(8, int(1000 / avg_sentence_length)))
            params = {
                "sentences_per_chunk": sentences_per_chunk,
                "overlap_sentences": max(1, sentences_per_chunk // 3)
            }
        
        elif strategy == "semantic":
            params = {
                "similarity_threshold": 0.75 if use_case == "rag" else 0.7,
                "min_chunk_size": 200 if use_case in ["qa", "search"] else 150
            }
        
        elif strategy == "token":
            if use_case == "rag":
                max_tokens = 512
            elif use_case == "summarization":
                max_tokens = 1024
            else:
                max_tokens = 400
            
            params = {
                "max_tokens": max_tokens,
                "overlap_tokens": max_tokens // 8
            }
        
        elif strategy == "paragraph":
            avg_para_length = doc_length / max(paragraph_count, 1)
            if avg_para_length > 800:
                paragraphs_per_chunk = 1
            elif avg_para_length > 400:
                paragraphs_per_chunk = 2
            else:
                paragraphs_per_chunk = 3
            
            params = {
                "paragraphs_per_chunk": paragraphs_per_chunk
            }
        
        elif strategy == "sliding":
            params = {
                "window_size": min(300, doc_length // 50),
                "stride": min(150, doc_length // 100)
            }
        
        elif strategy == "recursive":
            params = {
                "max_size": 1200 if use_case == "summarization" else 800,
                "separators": ["\\n\\n", "\\n", ". ", " "]
            }
        
        elif strategy == "regex":
            params = {
                "pattern": r'\\n\\s*\\n',
                "min_chunk_size": 100
            }
        
        elif strategy == "markdown":
            params = {
                "respect_headers": True
            }
        
        elif strategy == "code":
            params = {
                "language": "python"  # Default, could be detected
            }
        
        return params
    
    def _generate_reasoning(self, strategy: str, document_type: str, use_case: str, analysis: Dict) -> str:
        """Generate human-readable reasoning for the recommendation"""
        
        doc_length = analysis.get("char_count", 0)
        sentence_count = analysis.get("sentence_count", 0)
        
        reasoning_parts = []
        
        # Document type reasoning
        if document_type == "code":
            reasoning_parts.append("Code-aware chunking preserves function and class boundaries")
        elif document_type == "academic":
            reasoning_parts.append("Semantic chunking maintains topical coherence in academic text")
        elif document_type == "markdown":
            reasoning_parts.append("Markdown-aware chunking respects document structure")
        
        # Use case reasoning
        if use_case == "rag":
            reasoning_parts.append("optimized for retrieval-augmented generation")
        elif use_case == "summarization":
            reasoning_parts.append("configured for effective summarization")
        elif use_case == "qa":
            reasoning_parts.append("tuned for question-answering tasks")
        
        # Document characteristics
        if doc_length > 20000:
            reasoning_parts.append("handles long document efficiently")
        elif doc_length < 1000:
            reasoning_parts.append("appropriate for short text")
        
        if sentence_count > 0:
            avg_sentence_length = doc_length / sentence_count
            if avg_sentence_length > 25:
                reasoning_parts.append("accommodates complex sentence structure")
        
        return ". ".join(reasoning_parts).capitalize() + "."
