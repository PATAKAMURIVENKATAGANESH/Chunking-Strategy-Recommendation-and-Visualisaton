# Configuration file for the Visual Chunking Platform

import os
from typing import Dict, Any

class Config:
    """Application configuration"""
    
    # API Configuration
    API_HOST = os.getenv("API_HOST", "0.0.0.0")
    API_PORT = int(os.getenv("API_PORT", "8000"))
    API_RELOAD = os.getenv("API_RELOAD", "True").lower() == "true"
    
    # CORS Configuration
    CORS_ORIGINS = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
    ]
    
    # File Upload Configuration
    MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
    ALLOWED_EXTENSIONS = {
        '.txt', '.pdf', '.docx', '.html', '.htm', 
        '.md', '.markdown', '.json', '.csv', '.xml'
    }
    
    # Chunking Configuration
    DEFAULT_CHUNK_SIZE = 1000
    DEFAULT_OVERLAP = 100
    MAX_CHUNKS = 10000
    
    # ML Configuration
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    USE_ENHANCED_RECOMMENDATIONS = bool(OPENAI_API_KEY)
    
    # Performance Configuration
    ENABLE_CACHING = True
    CACHE_TTL = 3600  # 1 hour
    
    # Logging Configuration
    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
    LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    
    # Security Configuration
    ENABLE_RATE_LIMITING = True
    RATE_LIMIT_PER_MINUTE = 100
    
    @classmethod
    def get_chunking_defaults(cls) -> Dict[str, Any]:
        """Get default parameters for chunking strategies"""
        return {
            "fixed": {
                "chunk_size": cls.DEFAULT_CHUNK_SIZE,
                "overlap": cls.DEFAULT_OVERLAP
            },
            "sliding": {
                "window_size": 500,
                "stride": 250
            },
            "sentence": {
                "sentences_per_chunk": 5,
                "overlap_sentences": 1
            },
            "paragraph": {
                "paragraphs_per_chunk": 2
            },
            "semantic": {
                "similarity_threshold": 0.7,
                "min_chunk_size": 100
            },
            "regex": {
                "pattern": r'\n\s*\n',
                "min_chunk_size": 50
            },
            "token": {
                "max_tokens": 500,
                "overlap_tokens": 50
            },
            "recursive": {
                "max_size": 1000,
                "separators": ["\n\n", "\n", ". ", " "]
            },
            "markdown": {
                "respect_headers": True
            },
            "code": {
                "language": "python"
            }
        }
    
    @classmethod
    def validate_file(cls, filename: str, file_size: int) -> tuple[bool, str]:
        """Validate uploaded file"""
        if file_size > cls.MAX_FILE_SIZE:
            return False, f"File size ({file_size}) exceeds maximum allowed size ({cls.MAX_FILE_SIZE})"
        
        if filename:
            _, ext = os.path.splitext(filename.lower())
            if ext not in cls.ALLOWED_EXTENSIONS:
                return False, f"File extension '{ext}' is not supported"
        
        return True, "File is valid"
