import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Download as DownloadIcon,
  ContentCopy as CopyIcon,
  Analytics as ChartIcon,
  List as ListView,
  Code as CodeIcon,
} from '@mui/icons-material';
import { FixedSizeList as VirtualList } from 'react-window';

// Charts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';

// API service
import apiService from '../services/apiService';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`viz-tabpanel-${index}`}
      aria-labelledby={`viz-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

const VisualizationPanel = ({ document, chunks, stats, loading }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedChunk, setSelectedChunk] = useState(null);
  const [viewDialog, setViewDialog] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);
  const [exportFormat, setExportFormat] = useState('json');
  const [hoveredChunk, setHoveredChunk] = useState(null);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleChunkClick = (chunk) => {
    setSelectedChunk(chunk);
    setViewDialog(true);
  };

  const handleCopyChunk = (chunk) => {
    navigator.clipboard.writeText(chunk.content);
  };

  const handleExport = async () => {
    try {
      const chunkContents = chunks.map(chunk => chunk.content);
      const metadata = {
        document_name: document?.filename || 'Unknown',
        total_chunks: chunks.length,
        export_date: new Date().toISOString(),
        stats: stats,
      };

      const result = await apiService.exportChunks(chunkContents, exportFormat, metadata);
      
      if (exportFormat === 'json') {
        const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
        downloadBlob(blob, `chunks_export.json`);
      } else if (exportFormat === 'csv') {
        const blob = new Blob([result.csv_data], { type: 'text/csv' });
        downloadBlob(blob, `chunks_export.csv`);
      }
      
      setExportDialog(false);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!chunks || chunks.length === 0) return null;

    const lengthData = chunks.map((chunk, index) => ({
      index: index + 1,
      length: chunk.length,
      tokenCount: chunk.token_count,
      wordCount: chunk.word_count,
    }));

    const sizeDistribution = chunks.reduce((acc, chunk) => {
      const sizeRange = Math.floor(chunk.length / 200) * 200;
      const label = `${sizeRange}-${sizeRange + 199}`;
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    }, {});

    const sizeDistributionData = Object.entries(sizeDistribution).map(([range, count]) => ({
      range,
      count,
    }));

    return {
      lengthData,
      sizeDistributionData,
    };
  }, [chunks]);

  const renderTextWithHighlights = () => {
    if (!document || !chunks) return null;

    const text = document.content;
    const highlights = [];
    
    chunks.forEach((chunk, index) => {
      if (chunk.start_char !== undefined && chunk.end_char !== undefined) {
        highlights.push({
          start: chunk.start_char,
          end: chunk.end_char,
          index,
          chunk,
        });
      }
    });

    // Sort highlights by start position
    highlights.sort((a, b) => a.start - b.start);

    const elements = [];
    let lastEnd = 0;

    highlights.forEach((highlight, idx) => {
      // Add text before highlight
      if (highlight.start > lastEnd) {
        elements.push(
          <span key={`text-${idx}`}>
            {text.slice(lastEnd, highlight.start)}
          </span>
        );
      }

      // Add highlighted chunk
      elements.push(
        <span
          key={`chunk-${idx}`}
          style={{
            backgroundColor: hoveredChunk === highlight.index ? 
              'rgba(25, 118, 210, 0.3)' : 'rgba(25, 118, 210, 0.1)',
            borderLeft: '3px solid #1976d2',
            paddingLeft: '4px',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
          }}
          onClick={() => handleChunkClick(highlight.chunk)}
          onMouseEnter={() => setHoveredChunk(highlight.index)}
          onMouseLeave={() => setHoveredChunk(null)}
          title={`Chunk ${highlight.index + 1} (${highlight.chunk.length} chars)`}
        >
          {text.slice(highlight.start, highlight.end)}
        </span>
      );

      lastEnd = highlight.end;
    });

    // Add remaining text
    if (lastEnd < text.length) {
      elements.push(
        <span key="text-end">
          {text.slice(lastEnd)}
        </span>
      );
    }

    return (
      <Box
        sx={{
          fontFamily: 'monospace',
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word',
          maxHeight: '60vh',
          overflow: 'auto',
          p: 2,
          border: 1,
          borderColor: 'grey.300',
          borderRadius: 1,
        }}
        className="custom-scrollbar"
      >
        {elements}
      </Box>
    );
  };

  const ChunkListItem = ({ index, style }) => {
    const chunk = chunks[index];
    return (
      <div style={style}>
        <ListItem
          button
          onClick={() => handleChunkClick(chunk)}
          onMouseEnter={() => setHoveredChunk(index)}
          onMouseLeave={() => setHoveredChunk(null)}
          sx={{
            borderLeft: 3,
            borderColor: hoveredChunk === index ? 'primary.main' : 'transparent',
            bgcolor: hoveredChunk === index ? 'action.hover' : 'transparent',
          }}
        >
          <ListItemText
            primary={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" fontWeight="bold">
                  Chunk {index + 1}
                </Typography>
                <Chip label={`${chunk.length} chars`} size="small" />
                <Chip label={`${chunk.token_count} tokens`} size="small" />
              </Box>
            }
            secondary={
              <Typography
                variant="body2"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {chunk.content}
              </Typography>
            }
          />
          <Box>
            <Tooltip title="View full chunk">
              <IconButton size="small" onClick={(e) => {
                e.stopPropagation();
                handleChunkClick(chunk);
              }}>
                <ViewIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Copy to clipboard">
              <IconButton size="small" onClick={(e) => {
                e.stopPropagation();
                handleCopyChunk(chunk);
              }}>
                <CopyIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </ListItem>
        <Divider />
      </div>
    );
  };

  if (!document) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="text.secondary">
          Upload a document or input text to see visualization
        </Typography>
      </Box>
    );
  }

  if (!chunks || chunks.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="text.secondary">
          Generate chunks to see visualization
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          Document Visualization ({chunks.length} chunks)
        </Typography>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={() => setExportDialog(true)}
          disabled={loading}
        >
          Export
        </Button>
      </Box>

      <Tabs value={activeTab} onChange={handleTabChange}>
        <Tab icon={<CodeIcon />} label="Text View" />
        <Tab icon={<ListView />} label="Chunk List" />
        <Tab icon={<ChartIcon />} label="Analytics" />
      </Tabs>

      <TabPanel value={activeTab} index={0}>
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Click on highlighted sections to view individual chunks
          </Typography>
          {renderTextWithHighlights()}
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <Box sx={{ mt: 2, height: 500 }}>
          <VirtualList
            height={500}
            itemCount={chunks.length}
            itemSize={120}
          >
            {ChunkListItem}
          </VirtualList>
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        <Box sx={{ mt: 2 }}>
          {chartData && (
            <Box>
              {/* Chunk Size Distribution */}
              <Paper sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Chunk Size Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={chartData.sizeDistributionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="range" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="count" fill="#1976d2" />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>

              {/* Chunk Length Progression */}
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Chunk Length Progression
                </Typography>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData.lengthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="index" />
                    <YAxis />
                    <RechartsTooltip />
                    <Line type="monotone" dataKey="length" stroke="#1976d2" strokeWidth={2} />
                    <Line type="monotone" dataKey="tokenCount" stroke="#dc004e" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Box>
          )}
        </Box>
      </TabPanel>

      {/* Chunk View Dialog */}
      <Dialog
        open={viewDialog}
        onClose={() => setViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              Chunk {selectedChunk?.index + 1}
            </Typography>
            <Box>
              <Chip label={`${selectedChunk?.length} chars`} sx={{ mr: 1 }} />
              <Chip label={`${selectedChunk?.token_count} tokens`} />
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TextField
            multiline
            rows={12}
            fullWidth
            value={selectedChunk?.content || ''}
            variant="outlined"
            InputProps={{
              readOnly: true,
              style: { fontFamily: 'monospace' }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => handleCopyChunk(selectedChunk)} startIcon={<CopyIcon />}>
            Copy
          </Button>
          <Button onClick={() => setViewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={exportDialog} onClose={() => setExportDialog(false)}>
        <DialogTitle>Export Chunks</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Format</InputLabel>
            <Select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
            >
              <MenuItem value="json">JSON</MenuItem>
              <MenuItem value="csv">CSV</MenuItem>
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Export will include chunk content and metadata.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialog(false)}>Cancel</Button>
          <Button onClick={handleExport} variant="contained">Export</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VisualizationPanel;
