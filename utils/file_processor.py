from fastapi import UploadFile
import io
import os
from typing import Dict, Any, Optional
import tempfile
import mimetypes

try:
    import PyPDF2
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False

try:
    from docx import Document
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False

try:
    from bs4 import BeautifulSoup
    HTML_AVAILABLE = True
except ImportError:
    HTML_AVAILABLE = False

class FileProcessor:
    """Process and extract text from various file formats"""
    
    def __init__(self):
        self.supported_formats = {
            "text/plain": self._process_text,
            "application/pdf": self._process_pdf,
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": self._process_docx,
            "text/html": self._process_html,
            "text/markdown": self._process_text,
            "application/json": self._process_text,
            "text/csv": self._process_text,
            "application/xml": self._process_xml
        }
    
    async def process_file(self, file: UploadFile) -> str:
        """Process uploaded file and extract text content"""
        
        # Read file content
        content = await file.read()
        
        # Determine file type
        content_type = file.content_type
        if not content_type:
            content_type, _ = mimetypes.guess_type(file.filename)
        
        # Process based on file type
        if content_type in self.supported_formats:
            try:
                text = self.supported_formats[content_type](content, file.filename)
                return text
            except Exception as e:
                # Fallback to text processing
                return self._process_text(content, file.filename)
        else:
            # Default to text processing
            return self._process_text(content, file.filename)
    
    def _process_text(self, content: bytes, filename: str = "") -> str:
        """Process plain text files"""
        try:
            # Try different encodings
            for encoding in ['utf-8', 'latin-1', 'cp1252']:
                try:
                    return content.decode(encoding)
                except UnicodeDecodeError:
                    continue
            
            # If all encodings fail, use errors='ignore'
            return content.decode('utf-8', errors='ignore')
        except Exception:
            return str(content)
    
    def _process_pdf(self, content: bytes, filename: str = "") -> str:
        """Process PDF files"""
        if not PDF_AVAILABLE:
            raise ValueError("PyPDF2 not available. Install with: pip install PyPDF2")
        
        try:
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            text = ""
            
            for page_num in range(len(pdf_reader.pages)):
                page = pdf_reader.pages[page_num]
                text += page.extract_text() + "\n"
            
            return text.strip()
        except Exception as e:
            raise ValueError(f"Error processing PDF: {str(e)}")
    
    def _process_docx(self, content: bytes, filename: str = "") -> str:
        """Process Word documents"""
        if not DOCX_AVAILABLE:
            raise ValueError("python-docx not available. Install with: pip install python-docx")
        
        try:
            # Save content to temporary file
            with tempfile.NamedTemporaryFile(delete=False, suffix='.docx') as temp_file:
                temp_file.write(content)
                temp_file_path = temp_file.name
            
            try:
                doc = Document(temp_file_path)
                text = ""
                
                for paragraph in doc.paragraphs:
                    text += paragraph.text + "\n"
                
                return text.strip()
            finally:
                os.unlink(temp_file_path)
                
        except Exception as e:
            raise ValueError(f"Error processing DOCX: {str(e)}")
    
    def _process_html(self, content: bytes, filename: str = "") -> str:
        """Process HTML files"""
        if not HTML_AVAILABLE:
            raise ValueError("BeautifulSoup not available. Install with: pip install beautifulsoup4")
        
        try:
            html_content = content.decode('utf-8', errors='ignore')
            soup = BeautifulSoup(html_content, 'html.parser')
            
            # Remove script and style elements
            for script in soup(["script", "style"]):
                script.decompose()
            
            # Get text
            text = soup.get_text()
            
            # Clean up whitespace
            lines = (line.strip() for line in text.splitlines())
            chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
            text = ' '.join(chunk for chunk in chunks if chunk)
            
            return text
        except Exception as e:
            raise ValueError(f"Error processing HTML: {str(e)}")
    
    def _process_xml(self, content: bytes, filename: str = "") -> str:
        """Process XML files"""
        if not HTML_AVAILABLE:
            return self._process_text(content, filename)
        
        try:
            xml_content = content.decode('utf-8', errors='ignore')
            soup = BeautifulSoup(xml_content, 'xml')
            
            # Get text content
            text = soup.get_text()
            
            # Clean up whitespace
            lines = (line.strip() for line in text.splitlines())
            text = '\n'.join(line for line in lines if line)
            
            return text
        except Exception as e:
            raise ValueError(f"Error processing XML: {str(e)}")
    
    def get_supported_formats(self) -> Dict[str, str]:
        """Get list of supported file formats"""
        return {
            "text/plain": "Plain Text (.txt)",
            "application/pdf": "PDF (.pdf)" + (" - Available" if PDF_AVAILABLE else " - Requires PyPDF2"),
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word Document (.docx)" + (" - Available" if DOCX_AVAILABLE else " - Requires python-docx"),
            "text/html": "HTML (.html)" + (" - Available" if HTML_AVAILABLE else " - Requires BeautifulSoup"),
            "text/markdown": "Markdown (.md)",
            "application/json": "JSON (.json)",
            "text/csv": "CSV (.csv)",
            "application/xml": "XML (.xml)" + (" - Available" if HTML_AVAILABLE else " - Basic support only")
        }
    
    def validate_file(self, file: UploadFile) -> Dict[str, Any]:
        """Validate uploaded file"""
        
        validation_result = {
            "valid": True,
            "errors": [],
            "warnings": [],
            "file_info": {
                "filename": file.filename,
                "content_type": file.content_type,
                "size": None
            }
        }
        
        # Check file extension
        if file.filename:
            _, ext = os.path.splitext(file.filename.lower())
            supported_extensions = ['.txt', '.pdf', '.docx', '.html', '.md', '.json', '.csv', '.xml']
            
            if ext not in supported_extensions:
                validation_result["warnings"].append(f"File extension {ext} may not be fully supported")
        
        # Check content type
        if file.content_type not in self.supported_formats:
            content_type, _ = mimetypes.guess_type(file.filename) if file.filename else (None, None)
            if content_type not in self.supported_formats:
                validation_result["warnings"].append("File type may not be fully supported")
        
        return validation_result
