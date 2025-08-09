# Visual Chunking Platform

A comprehensive, full-stack application for intelligent document chunking with ML-driven recommendations and interactive visualizations.

## 🚀 Features

### Core Functionality
- **Multiple Chunking Strategies**: Fixed-size, sliding window, sentence-based, paragraph-based, semantic, regex, token-based, recursive, markdown-aware, and code-aware chunking
- **ML-Powered Recommendations**: AI system analyzes documents and recommends optimal chunking strategies based on content type and use case
- **Interactive Visualization**: Real-time visualization of chunk boundaries, statistics, and document structure
- **Strategy Comparison**: Side-by-side comparison of different chunking approaches with detailed metrics
- **Multi-format Support**: Text, PDF, DOCX, HTML, Markdown, JSON, CSV, and XML files

### Advanced Features
- **Document Analysis**: Comprehensive text analysis including complexity scoring, structure detection, and content pattern recognition
- **Export Capabilities**: Export chunks in JSON or CSV format with metadata
- **Real-time Statistics**: Detailed metrics including token counts, length distributions, and quality scores
- **Responsive Design**: Modern, mobile-friendly interface built with Material-UI
- **Performance Optimized**: Virtual scrolling for large documents and efficient chunk processing

## 🏗️ Architecture

### Backend (Python FastAPI)
- **FastAPI Framework**: High-performance async API with automatic documentation
- **Advanced Text Processing**: Multiple chunking algorithms with configurable parameters
- **ML Recommendation Engine**: Document analysis and strategy recommendation system
- **File Processing**: Support for various document formats with robust error handling
- **RESTful API**: Clean, well-documented endpoints for all functionality

### Frontend (React)
- **Modern React**: Hooks-based components with Material-UI design system
- **Interactive Visualizations**: Real-time charts and visual chunk boundaries
- **Responsive Layout**: Adaptive interface that works on desktop and mobile
- **State Management**: Efficient state handling for complex document workflows
- **Performance**: Virtual scrolling and optimized rendering for large documents

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chunking-platform
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Download NLTK data** (if using semantic chunking)
   ```python
   python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords')"
   ```

5. **Start the backend server**
   ```bash
   python main.py
   ```
   
   The API will be available at `http://localhost:8000`
   API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   
   The application will be available at `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# API Configuration
API_HOST=0.0.0.0
API_PORT=8000

# Frontend Configuration
REACT_APP_API_URL=http://localhost:8000

# Optional: OpenAI API key for enhanced recommendations
OPENAI_API_KEY=your_openai_api_key_here
```

### Backend Configuration

The backend can be configured through environment variables or by modifying `main.py`:

- **CORS Origins**: Configure allowed frontend origins
- **File Size Limits**: Adjust maximum upload file sizes
- **Chunking Parameters**: Set default parameters for chunking strategies

## 📖 Usage

### Basic Workflow

1. **Upload Document**: Use the file upload or paste text directly
2. **Get Recommendations**: AI analyzes your document and suggests optimal strategies
3. **Generate Chunks**: Apply recommended or custom chunking strategies
4. **Visualize Results**: Explore chunk boundaries and statistics
5. **Compare Strategies**: Test multiple approaches side-by-side
6. **Export Data**: Download chunks for use in your applications

### API Usage

The platform provides a REST API for programmatic access:

```python
import requests

# Upload document
files = {'file': open('document.pdf', 'rb')}
response = requests.post('http://localhost:8000/upload', files=files)
document = response.json()

# Get recommendation
rec_response = requests.post('http://localhost:8000/recommend', json={
    'text': document['content'],
    'use_case': 'rag'
})
recommendation = rec_response.json()

# Apply chunking
chunk_response = requests.post('http://localhost:8000/chunk', json={
    'text': document['content'],
    'strategy': recommendation['primary_strategy'],
    'params': recommendation['parameters']
})
chunks = chunk_response.json()
```

## 🧠 Chunking Strategies

### Available Strategies

1. **Fixed Size**: Split text into fixed character lengths with overlap
2. **Sliding Window**: Overlapping windows of fixed word count
3. **Sentence-based**: Group sentences with configurable overlap
4. **Paragraph-based**: Chunk by paragraph boundaries
5. **Semantic**: Split based on semantic similarity between sentences
6. **Regex**: Custom splitting using regular expressions
7. **Token-based**: Split by token count (tiktoken encoding)
8. **Recursive**: Multi-level splitting with different separators
9. **Markdown-aware**: Respect markdown structure and headers
10. **Code-aware**: Preserve function and class boundaries

### Recommendation Engine

The ML recommendation system considers:
- **Document Type**: Academic, code, markdown, technical, narrative, conversational
- **Content Analysis**: Length, complexity, structure, patterns
- **Use Case**: RAG, summarization, Q&A, search, general purpose
- **Quality Metrics**: Consistency, efficiency, coverage

## 📊 Metrics and Analytics

### Chunk Statistics
- Total chunks and coverage ratio
- Length distribution (min, max, average, median, std dev)
- Token and word counts
- Compression and efficiency ratios

### Quality Scores
- **Consistency**: Low variance in chunk sizes
- **Efficiency**: High coverage with minimal overlap
- **Quality**: Combined metric for overall performance

### Visualizations
- Interactive text view with highlighted chunk boundaries
- Statistical charts (bar charts, line graphs, radar charts)
- Distribution analysis and comparative metrics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow PEP 8 for Python code
- Use ESLint and Prettier for JavaScript/React code
- Add tests for new features
- Update documentation for API changes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔮 Future Enhancements

- **Vector Database Integration**: Direct integration with Pinecone, Weaviate, ChromaDB
- **Multimodal Support**: Handle documents with images and tables
- **Custom Models**: Train custom chunking models on specific domains
- **Batch Processing**: Process multiple documents simultaneously
- **API Rate Limiting**: Enterprise-grade API management
- **User Authentication**: Multi-user support with saved preferences
- **Advanced Analytics**: A/B testing for chunking strategies
- **Plugin System**: Extensible architecture for custom chunkers

## 📞 Support

- **Documentation**: Full API docs available at `/docs` endpoint
- **Issues**: Report bugs and request features via GitHub issues
- **Community**: Join discussions in the repository

## 🎯 Use Cases

### RAG (Retrieval-Augmented Generation)
- Optimize chunk sizes for vector embeddings
- Balance context length with retrieval accuracy
- Minimize information loss across chunk boundaries

### Document Analysis
- Extract structured information from unstructured text
- Analyze document patterns and complexity
- Compare processing strategies for different content types

### Content Processing Pipelines
- Preprocess documents for NLP tasks
- Prepare text for summarization or Q&A systems
- Optimize for specific model context windows

---

**Built with ❤️ for the AI and NLP community**
