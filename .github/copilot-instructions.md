# Visual Chunking Platform - GitHub Copilot Instructions

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## Project Overview

This is a Visual & Intelligent Chunking Platform - a comprehensive full-stack application for document chunking analysis, strategy comparison, and ML-driven recommendations.

## Architecture

- **Backend**: Python FastAPI with advanced text processing and ML recommendation engine
- **Frontend**: React with Material-UI for interactive visualizations and user interface
- **Core Features**: Multiple chunking strategies, document analysis, real-time visualization, strategy comparison

## Code Style Guidelines

### Python (Backend)
- Follow PEP 8 style guidelines
- Use type hints for function parameters and return values
- Implement comprehensive error handling with try-catch blocks
- Use async/await for I/O operations where applicable
- Document functions with docstrings

### JavaScript/React (Frontend)
- Use functional components with hooks
- Follow Material-UI design patterns and components
- Implement proper error boundaries and loading states
- Use meaningful variable and component names
- Optimize for performance with React.memo and useMemo where appropriate

## Key Components

### Backend Modules
- `main.py`: FastAPI application with CORS and route definitions
- `chunking/text_chunker.py`: Core chunking algorithms and strategies
- `chunking/strategy_recommender.py`: ML-based recommendation system
- `utils/file_processor.py`: File upload and processing utilities
- `utils/document_analyzer.py`: Document analysis and feature extraction

### Frontend Components
- `App.js`: Main application component with state management
- `components/DocumentUpload.js`: File upload and text input interface
- `components/ChunkingInterface.js`: Strategy selection and parameter configuration
- `components/VisualizationPanel.js`: Interactive chunk visualization
- `components/ComparisonPanel.js`: Strategy comparison and analysis
- `components/RecommendationPanel.js`: ML-driven recommendations display
- `components/StatsPanel.js`: Statistics and metrics visualization

## Development Patterns

### API Integration
- Use the `apiService.js` for all backend communication
- Implement proper error handling and loading states
- Use async/await for API calls
- Handle different response formats (JSON, file downloads)

### State Management
- Use React hooks (useState, useEffect, useCallback) for component state
- Lift state up to parent components when shared between siblings
- Implement loading states for async operations
- Use proper dependency arrays in useEffect hooks

### UI/UX Patterns
- Follow Material-UI design system conventions
- Implement responsive design for mobile compatibility
- Use proper accessibility attributes (ARIA labels, alt text)
- Provide user feedback for all actions (loading, success, error states)

## Common Tasks

### Adding New Chunking Strategy
1. Implement the strategy method in `text_chunker.py`
2. Add strategy info to `get_available_strategies()`
3. Update recommendation weights in `strategy_recommender.py`
4. Test with various document types

### Adding New Visualization
1. Create component in `components/` directory
2. Import and integrate in appropriate panel
3. Use Recharts for charts and graphs
4. Ensure responsive design and proper data handling

### API Endpoint Development
1. Define Pydantic models for request/response
2. Implement route in `main.py`
3. Add error handling and validation
4. Update API service in frontend
5. Test with various inputs

## Testing Guidelines
- Write unit tests for core chunking algorithms
- Test API endpoints with various file types and edge cases
- Implement React component testing with React Testing Library
- Test responsive design across different screen sizes

## Performance Considerations
- Use virtual scrolling for large chunk lists
- Implement debouncing for real-time parameter changes
- Optimize chunking algorithms for large documents
- Use React.memo for expensive component renders

## Security Notes
- Validate file uploads and sanitize content
- Implement proper CORS configuration
- Handle user input safely (XSS prevention)
- Limit file upload sizes and processing time

## Documentation Standards
- Comment complex algorithms and business logic
- Document API endpoints with FastAPI automatic docs
- Provide examples in docstrings
- Keep README.md updated with new features
