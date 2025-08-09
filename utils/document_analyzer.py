import re
from typing import Dict, Any, List
import math
from collections import Counter

class DocumentAnalyzer:
    """Analyze document characteristics for chunking strategy recommendation"""
    
    def __init__(self):
        # Common words for complexity analysis
        self.common_words = set([
            'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have',
            'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you',
            'do', 'at', 'this', 'but', 'his', 'by', 'from'
        ])
    
    def analyze(self, text: str, filename: str = "") -> Dict[str, Any]:
        """Comprehensive document analysis"""
        
        if not text or not text.strip():
            return self._empty_analysis()
        
        analysis = {}
        
        # Basic metrics
        analysis.update(self._basic_metrics(text))
        
        # Structure analysis
        analysis.update(self._structure_analysis(text))
        
        # Language complexity
        analysis.update(self._complexity_analysis(text))
        
        # Content patterns
        analysis.update(self._pattern_analysis(text))
        
        # File-specific analysis
        analysis.update(self._file_analysis(text, filename))
        
        return analysis
    
    def _empty_analysis(self) -> Dict[str, Any]:
        """Return empty analysis for empty text"""
        return {
            "char_count": 0,
            "word_count": 0,
            "sentence_count": 0,
            "paragraph_count": 0,
            "avg_sentence_length": 0,
            "avg_word_length": 0,
            "complexity_score": 0,
            "structure_score": 0,
            "content_type": "unknown"
        }
    
    def _basic_metrics(self, text: str) -> Dict[str, Any]:
        """Calculate basic text metrics"""
        
        # Character count
        char_count = len(text)
        
        # Word count
        words = re.findall(r'\b\w+\b', text.lower())
        word_count = len(words)
        
        # Sentence count (improved detection)
        sentences = re.split(r'[.!?]+\s+', text)
        sentences = [s.strip() for s in sentences if s.strip()]
        sentence_count = len(sentences)
        
        # Paragraph count
        paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
        paragraph_count = len(paragraphs)
        
        # Average metrics
        avg_sentence_length = char_count / max(sentence_count, 1)
        avg_word_length = sum(len(word) for word in words) / max(word_count, 1)
        avg_words_per_sentence = word_count / max(sentence_count, 1)
        
        return {
            "char_count": char_count,
            "word_count": word_count,
            "sentence_count": sentence_count,
            "paragraph_count": paragraph_count,
            "avg_sentence_length": round(avg_sentence_length, 2),
            "avg_word_length": round(avg_word_length, 2),
            "avg_words_per_sentence": round(avg_words_per_sentence, 2)
        }
    
    def _structure_analysis(self, text: str) -> Dict[str, Any]:
        """Analyze document structure"""
        
        # Header detection (markdown style)
        headers = re.findall(r'^#{1,6}\s+.+$', text, re.MULTILINE)
        header_count = len(headers)
        
        # List detection
        lists = re.findall(r'^\s*[-*+]\s+.+$', text, re.MULTILINE)
        list_count = len(lists)
        
        # Code block detection
        code_blocks = re.findall(r'```.*?```', text, re.DOTALL)
        inline_code = re.findall(r'`[^`]+`', text)
        code_count = len(code_blocks) + len(inline_code)
        
        # Table detection (simple)
        table_rows = re.findall(r'\|.*?\|', text)
        table_count = len([row for row in table_rows if row.count('|') > 2]) // 2
        
        # Link detection
        links = re.findall(r'https?://\S+|www\.\S+|\[.*?\]\(.*?\)', text)
        link_count = len(links)
        
        # Calculate structure score
        total_elements = header_count + list_count + code_count + table_count + link_count
        text_length = len(text)
        structure_score = min(1.0, total_elements / max(text_length / 1000, 1))
        
        return {
            "header_count": header_count,
            "list_count": list_count,
            "code_count": code_count,
            "table_count": table_count,
            "link_count": link_count,
            "structure_score": round(structure_score, 3)
        }
    
    def _complexity_analysis(self, text: str) -> Dict[str, Any]:
        """Analyze language complexity"""
        
        words = re.findall(r'\b\w+\b', text.lower())
        
        if not words:
            return {"complexity_score": 0, "vocabulary_diversity": 0}
        
        # Vocabulary diversity (unique words / total words)
        unique_words = set(words)
        vocabulary_diversity = len(unique_words) / len(words)
        
        # Lexical complexity (non-common words ratio)
        complex_words = [word for word in unique_words if word not in self.common_words and len(word) > 6]
        lexical_complexity = len(complex_words) / len(unique_words)
        
        # Sentence complexity (varied sentence lengths)
        sentences = re.split(r'[.!?]+', text)
        sentence_lengths = [len(s.split()) for s in sentences if s.strip()]
        
        if sentence_lengths:
            sentence_variance = self._calculate_variance(sentence_lengths)
            # Normalize variance
            avg_length = sum(sentence_lengths) / len(sentence_lengths)
            normalized_variance = sentence_variance / max(avg_length, 1)
        else:
            normalized_variance = 0
        
        # Overall complexity score
        complexity_score = (vocabulary_diversity * 0.4 + 
                          lexical_complexity * 0.4 + 
                          min(normalized_variance / 10, 0.2) * 1.0)
        
        return {
            "vocabulary_diversity": round(vocabulary_diversity, 3),
            "lexical_complexity": round(lexical_complexity, 3),
            "sentence_variance": round(normalized_variance, 3),
            "complexity_score": round(complexity_score, 3)
        }
    
    def _pattern_analysis(self, text: str) -> Dict[str, Any]:
        """Analyze content patterns"""
        
        # Dialogue detection
        dialogue_patterns = [
            r'"[^"]*"',  # Quoted speech
            r"'[^']*'",  # Single quoted speech
            r'^\s*[A-Z][a-z]*:\s*',  # Name: format
        ]
        
        dialogue_matches = 0
        for pattern in dialogue_patterns:
            dialogue_matches += len(re.findall(pattern, text, re.MULTILINE))
        
        dialogue_ratio = dialogue_matches / max(len(text.split()), 1)
        
        # Question detection
        questions = re.findall(r'[^.!?]*\?', text)
        question_ratio = len(questions) / max(len(text.split('.')), 1)
        
        # Numeric content
        numbers = re.findall(r'\b\d+(?:\.\d+)?\b', text)
        numeric_density = len(numbers) / max(len(text.split()), 1)
        
        # Technical terms (words with capitals, numbers, or special chars)
        technical_terms = re.findall(r'\b[A-Z][a-zA-Z0-9_]*\b|\b\w*[A-Z]\w*\b|\b\w*\d+\w*\b', text)
        technical_density = len(technical_terms) / max(len(text.split()), 1)
        
        return {
            "dialogue_ratio": round(dialogue_ratio, 3),
            "question_ratio": round(question_ratio, 3),
            "numeric_density": round(numeric_density, 3),
            "technical_density": round(technical_density, 3)
        }
    
    def _file_analysis(self, text: str, filename: str) -> Dict[str, Any]:
        """File-specific analysis"""
        
        file_ext = ""
        if filename:
            file_ext = filename.lower().split('.')[-1] if '.' in filename else ""
        
        # Content type detection
        content_type = self._detect_content_type(text, file_ext)
        
        # Language detection (basic)
        language = self._detect_language(text)
        
        return {
            "file_extension": file_ext,
            "content_type": content_type,
            "language": language,
            "estimated_reading_time": self._estimate_reading_time(text)
        }
    
    def _detect_content_type(self, text: str, file_ext: str) -> str:
        """Detect content type based on text patterns and file extension"""
        
        # File extension hints
        if file_ext in ['py', 'js', 'java', 'cpp', 'c', 'cs', 'php']:
            return "code"
        elif file_ext in ['md', 'markdown']:
            return "markdown"
        elif file_ext in ['html', 'htm']:
            return "html"
        elif file_ext in ['json']:
            return "data"
        
        # Content pattern detection
        code_patterns = [
            r'def\s+\w+\s*\(',
            r'function\s+\w+\s*\(',
            r'class\s+\w+',
            r'import\s+\w+',
            r'#include\s*<',
            r'public\s+class',
            r'var\s+\w+\s*=',
            r'for\s*\([^)]*\)\s*{',
            r'if\s*\([^)]*\)\s*{'
        ]
        
        code_score = sum(1 for pattern in code_patterns if re.search(pattern, text))
        
        if code_score > 2:
            return "code"
        
        # Academic patterns
        academic_patterns = [
            r'\babstract\b',
            r'\bintroduction\b',
            r'\bmethodology\b',
            r'\bresults\b',
            r'\bconclusion\b',
            r'\breferences\b'
        ]
        
        academic_score = sum(1 for pattern in academic_patterns 
                           if re.search(pattern, text, re.IGNORECASE))
        
        if academic_score > 1:
            return "academic"
        
        # Markdown patterns
        markdown_patterns = [
            r'^#{1,6}\s+',
            r'\*\*.*?\*\*',
            r'```.*?```',
            r'\[.*?\]\(.*?\)'
        ]
        
        markdown_score = sum(1 for pattern in markdown_patterns 
                           if re.search(pattern, text, re.MULTILINE))
        
        if markdown_score > 2:
            return "markdown"
        
        return "prose"
    
    def _detect_language(self, text: str) -> str:
        """Basic language detection"""
        
        # Check for programming language keywords
        python_keywords = ['def', 'class', 'import', 'from', 'if __name__']
        javascript_keywords = ['function', 'var', 'let', 'const', 'console.log']
        java_keywords = ['public class', 'private', 'protected', 'package']
        
        if any(keyword in text for keyword in python_keywords):
            return "python"
        elif any(keyword in text for keyword in javascript_keywords):
            return "javascript"
        elif any(keyword in text for keyword in java_keywords):
            return "java"
        
        return "natural"
    
    def _estimate_reading_time(self, text: str) -> Dict[str, float]:
        """Estimate reading time"""
        
        word_count = len(re.findall(r'\b\w+\b', text))
        
        # Average reading speeds (words per minute)
        speeds = {
            "slow": 200,
            "average": 250,
            "fast": 300
        }
        
        reading_times = {}
        for speed_type, wpm in speeds.items():
            minutes = word_count / wpm
            reading_times[f"{speed_type}_reading_minutes"] = round(minutes, 1)
        
        return reading_times
    
    def _calculate_variance(self, values: List[float]) -> float:
        """Calculate variance of a list of values"""
        if not values:
            return 0
        
        mean = sum(values) / len(values)
        variance = sum((x - mean) ** 2 for x in values) / len(values)
        return variance
