import React, { useState, useCallback, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Paper,
  Box,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Tabs,
  Tab,
  Alert,
  Snackbar
} from '@mui/material';
import { 
  Analytics as AnalyticsIcon,
  Compare as CompareIcon,
  Recommend as RecommendIcon,
  Upload as UploadIcon 
} from '@mui/icons-material';

// Components
import DocumentUpload from './components/DocumentUpload';
import ChunkingInterface from './components/ChunkingInterface';
import VisualizationPanel from './components/VisualizationPanel';
import ComparisonPanel from './components/ComparisonPanel';
import RecommendationPanel from './components/RecommendationPanel';
import StatsPanel from './components/StatsPanel';

// API service
import apiService from './services/apiService';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
  },
});

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState(0);
  const [document, setDocument] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [stats, setStats] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Handle document upload
  const handleDocumentUpload = useCallback(async (file, content) => {
    try {
      setLoading(true);
      setError('');
      
      const result = await apiService.uploadDocument(file);
      
      setDocument({
        filename: result.filename,
        content: result.content,
        analysis: result.analysis,
        contentType: result.content_type
      });
      
      setSuccess('Document uploaded successfully!');
      
      // Auto-recommend strategy
      const recResult = await apiService.getRecommendation(result.content);
      setRecommendation(recResult);
      
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle text input
  const handleTextInput = useCallback(async (text) => {
    try {
      setLoading(true);
      setError('');
      
      setDocument({
        filename: 'Direct Input',
        content: text,
        analysis: null,
        contentType: 'text/plain'
      });
      
      // Get recommendation for direct text input
      const recResult = await apiService.getRecommendation(text);
      setRecommendation(recResult);
      
      setSuccess('Text loaded successfully!');
      
    } catch (err) {
      setError(`Failed to process text: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle chunking
  const handleChunking = useCallback(async (strategy, params) => {
    if (!document) return;
    
    try {
      setLoading(true);
      setError('');
      
      const result = await apiService.chunkText(document.content, strategy, params);
      
      setChunks(result.chunks);
      setStats(result.stats);
      setSuccess(`Generated ${result.chunks.length} chunks using ${strategy} strategy`);
      
    } catch (err) {
      setError(`Chunking failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [document]);

  // Handle strategy comparison
  const handleComparison = useCallback(async (strategies) => {
    if (!document) return;
    
    try {
      setLoading(true);
      setError('');
      
      const result = await apiService.compareStrategies(document.content, strategies);
      
      setComparison(result.comparisons);
      setSuccess(`Compared ${strategies.length} strategies`);
      
    } catch (err) {
      setError(`Comparison failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [document]);

  // Handle recommendation refresh
  const handleRecommendationRefresh = useCallback(async (useCase) => {
    if (!document) return;
    
    try {
      setLoading(true);
      setError('');
      
      const result = await apiService.getRecommendation(
        document.content,
        null,
        useCase
      );
      
      setRecommendation(result);
      setSuccess('Recommendation updated!');
      
    } catch (err) {
      setError(`Recommendation failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [document]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleCloseError = () => {
    setError('');
  };

  const handleCloseSuccess = () => {
    setSuccess('');
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static" elevation={1}>
          <Toolbar>
            <AnalyticsIcon sx={{ mr: 2 }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Visual Chunking Platform
            </Typography>
            <Typography variant="body2">
              Intelligent Document Chunking & Analysis
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ mt: 2, mb: 4 }}>
          <Grid container spacing={3}>
            
            {/* Left Panel - Document Upload & Chunking Controls */}
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ height: 'fit-content' }}>
                <Box sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Document Input
                  </Typography>
                  <DocumentUpload
                    onFileUpload={handleDocumentUpload}
                    onTextInput={handleTextInput}
                    loading={loading}
                  />
                </Box>
              </Paper>

              {document && (
                <Paper elevation={2} sx={{ mt: 2 }}>
                  <Box sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      Chunking Controls
                    </Typography>
                    <ChunkingInterface
                      onChunk={handleChunking}
                      loading={loading}
                      recommendation={recommendation}
                    />
                  </Box>
                </Paper>
              )}

              {stats && (
                <Paper elevation={2} sx={{ mt: 2 }}>
                  <Box sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      Statistics
                    </Typography>
                    <StatsPanel stats={stats} />
                  </Box>
                </Paper>
              )}
            </Grid>

            {/* Right Panel - Main Content Area */}
            <Grid item xs={12} md={8}>
              <Paper elevation={2}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Tabs value={activeTab} onChange={handleTabChange}>
                    <Tab 
                      icon={<AnalyticsIcon />} 
                      label="Visualization" 
                      iconPosition="start" 
                    />
                    <Tab 
                      icon={<CompareIcon />} 
                      label="Comparison" 
                      iconPosition="start" 
                    />
                    <Tab 
                      icon={<RecommendIcon />} 
                      label="Recommendations" 
                      iconPosition="start" 
                    />
                  </Tabs>
                </Box>

                <TabPanel value={activeTab} index={0}>
                  <VisualizationPanel
                    document={document}
                    chunks={chunks}
                    stats={stats}
                    loading={loading}
                  />
                </TabPanel>

                <TabPanel value={activeTab} index={1}>
                  <ComparisonPanel
                    document={document}
                    comparison={comparison}
                    onCompare={handleComparison}
                    loading={loading}
                  />
                </TabPanel>

                <TabPanel value={activeTab} index={2}>
                  <RecommendationPanel
                    document={document}
                    recommendation={recommendation}
                    onRefresh={handleRecommendationRefresh}
                    onApply={handleChunking}
                    loading={loading}
                  />
                </TabPanel>
              </Paper>
            </Grid>
          </Grid>
        </Container>

        {/* Notifications */}
        <Snackbar
          open={!!error}
          autoHideDuration={6000}
          onClose={handleCloseError}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        >
          <Alert onClose={handleCloseError} severity="error">
            {error}
          </Alert>
        </Snackbar>

        <Snackbar
          open={!!success}
          autoHideDuration={4000}
          onClose={handleCloseSuccess}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseSuccess} severity="success">
            {success}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

export default App;
