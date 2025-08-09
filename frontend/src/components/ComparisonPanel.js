import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Chip,
  Button,
  Alert,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Compare as CompareIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  BarChart as ChartIcon,
} from '@mui/icons-material';

// Chart components
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts';

const ComparisonPanel = ({ document, comparison, onCompare, loading }) => {
  const [strategiesToCompare, setStrategiesToCompare] = useState([
    { strategy: 'fixed', params: { chunk_size: 1000, overlap: 100 } },
    { strategy: 'semantic', params: { similarity_threshold: 0.7, min_chunk_size: 100 } },
    { strategy: 'sentence', params: { sentences_per_chunk: 5, overlap_sentences: 1 } },
  ]);
  const [detailDialog, setDetailDialog] = useState(false);
  const [selectedComparison, setSelectedComparison] = useState(null);

  const handleAddStrategy = () => {
    setStrategiesToCompare([
      ...strategiesToCompare,
      { strategy: 'paragraph', params: { paragraphs_per_chunk: 2 } }
    ]);
  };

  const handleRemoveStrategy = (index) => {
    setStrategiesToCompare(strategiesToCompare.filter((_, i) => i !== index));
  };

  const handleRunComparison = () => {
    if (onCompare && strategiesToCompare.length > 0) {
      onCompare(strategiesToCompare);
    }
  };

  const handleViewDetails = (comparisonItem) => {
    setSelectedComparison(comparisonItem);
    setDetailDialog(true);
  };

  // Prepare comparison chart data
  const getComparisonChartData = () => {
    if (!comparison) return null;

    const chartData = comparison.map((item, index) => ({
      name: item.strategy,
      chunks: item.chunks.length,
      avgLength: Math.round(item.stats.average_chunk_length),
      avgTokens: Math.round(item.stats.average_tokens_per_chunk),
      coverage: Math.round(item.stats.coverage_ratio * 100),
    }));

    const radarData = comparison.map((item) => ({
      strategy: item.strategy,
      consistency: Math.round(100 - (item.stats.std_chunk_length / item.stats.average_chunk_length) * 100),
      efficiency: Math.round(item.stats.compression_ratio * 100),
      coverage: Math.round(item.stats.coverage_ratio * 100),
      quality: Math.round(
        (item.stats.coverage_ratio + 
         (1 - item.stats.std_chunk_length / item.stats.average_chunk_length) +
         item.stats.compression_ratio) / 3 * 100
      ),
    }));

    return { chartData, radarData };
  };

  const chartData = getComparisonChartData();

  const getQualityScore = (stats) => {
    const consistency = 1 - (stats.std_chunk_length / stats.average_chunk_length);
    const efficiency = stats.compression_ratio;
    const coverage = stats.coverage_ratio;
    
    return Math.round((consistency * 0.4 + efficiency * 0.3 + coverage * 0.3) * 100);
  };

  const getQualityColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  if (!document) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="text.secondary">
          Upload a document to start comparing chunking strategies
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Strategy Comparison
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={handleAddStrategy}
            sx={{ mr: 1 }}
            disabled={loading}
          >
            Add Strategy
          </Button>
          <Button
            variant="contained"
            startIcon={<CompareIcon />}
            onClick={handleRunComparison}
            disabled={loading || strategiesToCompare.length === 0}
          >
            {loading ? 'Comparing...' : 'Run Comparison'}
          </Button>
        </Box>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Strategies to Compare */}
      <Card sx={{ mb: 3 }}>
        <CardHeader title="Strategies to Compare" />
        <CardContent>
          <Grid container spacing={2}>
            {strategiesToCompare.map((item, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {item.strategy}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleRemoveStrategy(index)}
                        disabled={loading}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {Object.entries(item.params).map(([key, value]) => (
                        <Chip
                          key={key}
                          label={`${key}: ${value}`}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Comparison Results */}
      {comparison && (
        <Box>
          {/* Summary Table */}
          <Card sx={{ mb: 3 }}>
            <CardHeader title="Comparison Results" />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Strategy</TableCell>
                      <TableCell align="right">Chunks</TableCell>
                      <TableCell align="right">Avg Length</TableCell>
                      <TableCell align="right">Avg Tokens</TableCell>
                      <TableCell align="right">Coverage</TableCell>
                      <TableCell align="right">Quality Score</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {comparison.map((item, index) => {
                      const qualityScore = getQualityScore(item.stats);
                      return (
                        <TableRow key={index}>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              {item.strategy}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{item.chunks.length}</TableCell>
                          <TableCell align="right">
                            {Math.round(item.stats.average_chunk_length)}
                          </TableCell>
                          <TableCell align="right">
                            {Math.round(item.stats.average_tokens_per_chunk)}
                          </TableCell>
                          <TableCell align="right">
                            {Math.round(item.stats.coverage_ratio * 100)}%
                          </TableCell>
                          <TableCell align="right">
                            <Chip
                              label={`${qualityScore}%`}
                              color={getQualityColor(qualityScore)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Tooltip title="View details">
                              <IconButton
                                size="small"
                                onClick={() => handleViewDetails(item)}
                              >
                                <ViewIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Charts */}
          {chartData && (
            <Grid container spacing={3}>
              {/* Bar Chart */}
              <Grid item xs={12} lg={6}>
                <Card>
                  <CardHeader title="Chunk Count & Average Length" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={chartData.chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <RechartsTooltip />
                        <Bar dataKey="chunks" fill="#1976d2" name="Chunk Count" />
                        <Bar dataKey="avgLength" fill="#dc004e" name="Avg Length" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>

              {/* Radar Chart */}
              <Grid item xs={12} lg={6}>
                <Card>
                  <CardHeader title="Quality Metrics Comparison" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={chartData.radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="strategy" />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} />
                        <Radar
                          name="Consistency"
                          dataKey="consistency"
                          stroke="#1976d2"
                          fill="#1976d2"
                          fillOpacity={0.1}
                        />
                        <Radar
                          name="Efficiency"
                          dataKey="efficiency"
                          stroke="#dc004e"
                          fill="#dc004e"
                          fillOpacity={0.1}
                        />
                        <Radar
                          name="Coverage"
                          dataKey="coverage"
                          stroke="#2e7d32"
                          fill="#2e7d32"
                          fillOpacity={0.1}
                        />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Best Strategy Recommendation */}
          {comparison && comparison.length > 0 && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Best performing strategy:</strong>{' '}
                {comparison.reduce((best, current) => 
                  getQualityScore(current.stats) > getQualityScore(best.stats) ? current : best
                ).strategy} with a quality score of{' '}
                {getQualityScore(comparison.reduce((best, current) => 
                  getQualityScore(current.stats) > getQualityScore(best.stats) ? current : best
                ).stats)}%
              </Typography>
            </Alert>
          )}
        </Box>
      )}

      {/* Detail Dialog */}
      <Dialog
        open={detailDialog}
        onClose={() => setDetailDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Strategy Details: {selectedComparison?.strategy}
        </DialogTitle>
        <DialogContent>
          {selectedComparison && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Parameters
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                {Object.entries(selectedComparison.params).map(([key, value]) => (
                  <Chip
                    key={key}
                    label={`${key}: ${value}`}
                    variant="outlined"
                  />
                ))}
              </Box>

              <Typography variant="h6" gutterBottom>
                Statistics
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell>Total Chunks</TableCell>
                      <TableCell>{selectedComparison.stats.total_chunks}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Average Length</TableCell>
                      <TableCell>{Math.round(selectedComparison.stats.average_chunk_length)} chars</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Standard Deviation</TableCell>
                      <TableCell>{Math.round(selectedComparison.stats.std_chunk_length)} chars</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Min/Max Length</TableCell>
                      <TableCell>
                        {selectedComparison.stats.min_chunk_length} / {selectedComparison.stats.max_chunk_length} chars
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Coverage Ratio</TableCell>
                      <TableCell>{Math.round(selectedComparison.stats.coverage_ratio * 100)}%</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Compression Ratio</TableCell>
                      <TableCell>{selectedComparison.stats.compression_ratio.toFixed(2)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Sample Chunks (First 3)
              </Typography>
              {selectedComparison.chunks.slice(0, 3).map((chunk, index) => (
                <Card key={index} variant="outlined" sx={{ mb: 1 }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Chunk {index + 1} ({chunk.length} chars, {chunk.token_count} tokens)
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {chunk.content}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ComparisonPanel;
