import React, { useState, useCallback } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Tab,
  Tabs,
  Alert,
  LinearProgress,
  Chip,
  Stack,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  TextFields as TextIcon,
  Description as FileIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`upload-tabpanel-${index}`}
      aria-labelledby={`upload-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

const DocumentUpload = ({ onFileUpload, onTextInput, loading }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [textContent, setTextContent] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0 && onFileUpload) {
        const file = acceptedFiles[0];
        onFileUpload(file);
      }
    },
    [onFileUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/html': ['.html'],
      'text/markdown': ['.md'],
      'application/json': ['.json'],
      'text/csv': ['.csv'],
    },
    multiple: false,
    disabled: loading,
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleTextSubmit = () => {
    if (textContent.trim() && onTextInput) {
      onTextInput(textContent.trim());
    }
  };

  const handlePasteExample = (example) => {
    setTextContent(example);
  };

  const exampleTexts = {
    academic: `Abstract

This paper presents a novel approach to natural language processing using transformer-based models. We investigate the effectiveness of attention mechanisms in capturing long-range dependencies within textual data.

Introduction

Natural language processing (NLP) has evolved significantly with the advent of deep learning techniques. Traditional approaches relied heavily on hand-crafted features and rule-based systems. However, modern transformer architectures have revolutionized the field by enabling models to learn contextual representations automatically.

Methodology

Our approach combines self-attention mechanisms with positional encoding to process sequential data. We implement a multi-head attention system that allows the model to focus on different aspects of the input simultaneously.`,

    code: `import React, { useState, useEffect } from 'react';
import axios from 'axios';

function DataProcessor() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/data');
      setData(response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processItem = (item) => {
    return {
      ...item,
      processed: true,
      timestamp: new Date().toISOString()
    };
  };

  return (
    <div className="data-processor">
      <h2>Data Processing Component</h2>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <ul>
          {data.map(item => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default DataProcessor;`,

    narrative: `The old lighthouse stood sentinel on the rocky cliff, its weathered walls telling stories of countless storms weathered and ships guided safely to harbor. Captain Sarah Martinez had been the keeper for over a decade, and she knew every creak and groan of the ancient structure.

On this particular evening, as the fog rolled in from the Atlantic, Sarah climbed the spiral staircase to light the beacon. The ritual was sacred to her—each night, she would carefully tend the light that had saved so many lives over the years. The lens assembly, polished to perfection, caught the first glimmer of the evening light and transformed it into a powerful beam that could be seen for miles.

As she worked, Sarah reflected on the changes she had witnessed. Modern GPS and navigation systems had made lighthouses less critical for navigation, but this one remained operational, serving as both a historical landmark and a backup system for mariners. The local community had rallied to preserve it, understanding that some things were worth maintaining despite technological advances.`
  };

  return (
    <Box>
      <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
        <Tab icon={<UploadIcon />} label="Upload" />
        <Tab icon={<TextIcon />} label="Text Input" />
      </Tabs>

      {loading && <LinearProgress sx={{ mt: 1 }} />}

      <TabPanel value={activeTab} index={0}>
        <Box sx={{ mt: 2 }}>
          <Box
            {...getRootProps()}
            sx={{
              border: 2,
              borderColor: isDragActive ? 'primary.main' : 'grey.300',
              borderStyle: 'dashed',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: loading ? 'not-allowed' : 'pointer',
              bgcolor: isDragActive ? 'action.hover' : 'background.paper',
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: loading ? 'background.paper' : 'action.hover',
                borderColor: loading ? 'grey.300' : 'primary.main',
              },
            }}
          >
            <input {...getInputProps()} />
            <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragActive ? 'Drop the file here' : 'Drop file here or click to browse'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Supports: TXT, PDF, DOCX, HTML, MD, JSON, CSV
            </Typography>
            {loading && (
              <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                Processing file...
              </Typography>
            )}
          </Box>

          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Supported formats:</strong> Plain text (.txt), PDF (.pdf), 
              Word documents (.docx), HTML (.html), Markdown (.md), JSON (.json), CSV (.csv)
            </Typography>
          </Alert>
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <Box sx={{ mt: 2 }}>
          <TextField
            multiline
            rows={8}
            fullWidth
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Paste or type your text content here..."
            variant="outlined"
            disabled={loading}
          />

          <Stack direction="row" spacing={1} sx={{ mt: 2, mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ alignSelf: 'center' }}>
              Quick examples:
            </Typography>
            <Chip
              label="Academic"
              size="small"
              onClick={() => handlePasteExample(exampleTexts.academic)}
              disabled={loading}
            />
            <Chip
              label="Code"
              size="small"
              onClick={() => handlePasteExample(exampleTexts.code)}
              disabled={loading}
            />
            <Chip
              label="Narrative"
              size="small"
              onClick={() => handlePasteExample(exampleTexts.narrative)}
              disabled={loading}
            />
          </Stack>

          <Button
            variant="contained"
            onClick={handleTextSubmit}
            disabled={!textContent.trim() || loading}
            startIcon={<TextIcon />}
            fullWidth
          >
            {loading ? 'Processing...' : 'Process Text'}
          </Button>

          {textContent.trim() && (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Text length:</strong> {textContent.length} characters, 
                ~{textContent.split(/\s+/).length} words
              </Typography>
            </Alert>
          )}
        </Box>
      </TabPanel>
    </Box>
  );
};

export default DocumentUpload;
