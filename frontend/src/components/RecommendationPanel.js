import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  CardActions,
  Button,
  Chip,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Lightbulb as RecommendIcon,
  TrendingUp as TrendIcon,
  Speed as SpeedIcon,
  Security as QualityIcon,
  Refresh as RefreshIcon,
  PlayArrow as ApplyIcon,
  ExpandMore as ExpandMoreIcon,
  Star as StarIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';

const RecommendationPanel = ({ 
  document, 
  recommendation, 
  onRefresh, 
  onApply, 
  loading 
}) => {
  const [selectedUseCase, setSelectedUseCase] = useState('general');

  const useCases = {
    'general': 'General Purpose',
    'rag': 'Retrieval-Augmented Generation (RAG)',
    'summarization': 'Text Summarization',
    'qa': 'Question Answering',
    'search': 'Semantic Search',
  };

  const handleUseCaseChange = (event) => {
    const useCase = event.target.value;
    setSelectedUseCase(useCase);
    if (onRefresh) {
      onRefresh(useCase);
    }
  };

  const handleApplyRecommendation = () => {
    if (recommendation && onApply) {
      onApply(recommendation.primary_strategy, recommendation.parameters);
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'success';
    if (confidence >= 0.6) return 'warning';
    return 'error';
  };

  const getConfidenceLabel = (confidence) => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    return 'Low';
  };

  if (!document) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <RecommendIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Upload a document to get AI-powered chunking recommendations
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Our ML system will analyze your document and suggest the optimal chunking strategy
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          AI-Powered Recommendations
        </Typography>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Use Case</InputLabel>
          <Select
            value={selectedUseCase}
            onChange={handleUseCaseChange}
            disabled={loading}
          >
            {Object.entries(useCases).map(([key, label]) => (
              <MenuItem key={key} value={key}>{label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {recommendation ? (
        <Box>
          {/* Primary Recommendation */}
          <Card sx={{ mb: 3, border: 2, borderColor: 'primary.main' }}>
            <CardHeader
              avatar={<StarIcon color="primary" />}
              title="Recommended Strategy"
              subheader={`Optimized for ${useCases[selectedUseCase]}`}
              action={
                <Chip
                  label={`${getConfidenceLabel(recommendation.confidence)} Confidence`}
                  color={getConfidenceColor(recommendation.confidence)}
                  icon={<CheckIcon />}
                />
              }
            />
            <CardContent>
              <Box sx={{ mb: 2 }}>
                <Typography variant="h5" color="primary" gutterBottom>
                  {recommendation.primary_strategy.charAt(0).toUpperCase() + 
                   recommendation.primary_strategy.slice(1)} Chunking
                </Typography>
                
                {recommendation.reasoning && (
                  <Typography variant="body1" paragraph>
                    {recommendation.reasoning}
                  </Typography>
                )}

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                  <Chip 
                    icon={<QualityIcon />} 
                    label={`${Math.round(recommendation.confidence * 100)}% Match`} 
                    color="primary" 
                  />
                  <Chip 
                    icon={<TrendIcon />} 
                    label={recommendation.document_type || 'Auto-detected'} 
                    variant="outlined" 
                  />
                  <Chip 
                    icon={<SpeedIcon />} 
                    label={useCases[recommendation.use_case] || 'General'} 
                    variant="outlined" 
                  />
                </Box>
              </Box>

              {/* Parameters */}
              {recommendation.parameters && Object.keys(recommendation.parameters).length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Recommended Parameters:
                  </Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableBody>
                        {Object.entries(recommendation.parameters).map(([key, value]) => (
                          <TableRow key={key}>
                            <TableCell>
                              <Typography variant="body2" fontWeight="medium">
                                {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={Array.isArray(value) ? value.join(', ') : value} 
                                size="small" 
                                variant="outlined"
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </CardContent>
            <CardActions>
              <Button
                variant="contained"
                startIcon={<ApplyIcon />}
                onClick={handleApplyRecommendation}
                disabled={loading}
                size="large"
              >
                Apply Recommendation
              </Button>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={() => onRefresh && onRefresh(selectedUseCase)}
                disabled={loading}
              >
                Refresh
              </Button>
            </CardActions>
          </Card>

          {/* Alternative Strategies */}
          {recommendation.alternatives && recommendation.alternatives.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardHeader title="Alternative Strategies" />
              <CardContent>
                <List>
                  {recommendation.alternatives.map((alt, index) => (
                    <React.Fragment key={index}>
                      <ListItem>
                        <ListItemIcon>
                          <Typography variant="h6" color="text.secondary">
                            #{index + 2}
                          </Typography>
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="subtitle1" fontWeight="medium">
                                {alt.strategy.charAt(0).toUpperCase() + alt.strategy.slice(1)}
                              </Typography>
                              <Chip
                                label={`${Math.round(alt.score * 100)}% match`}
                                size="small"
                                color={alt.score > 0.7 ? 'success' : alt.score > 0.5 ? 'warning' : 'default'}
                              />
                            </Box>
                          }
                          secondary={`Confidence: ${getConfidenceLabel(alt.confidence)}`}
                        />
                        <Button
                          size="small"
                          onClick={() => onApply && onApply(alt.strategy, {})}
                          disabled={loading}
                        >
                          Try This
                        </Button>
                      </ListItem>
                      {index < recommendation.alternatives.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}

          {/* Document Analysis */}
          {recommendation.analysis && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">Document Analysis Details</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableBody>
                      <TableRow>
                        <TableCell><strong>Document Type</strong></TableCell>
                        <TableCell>{recommendation.document_type}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell><strong>Content Length</strong></TableCell>
                        <TableCell>{recommendation.analysis.char_count?.toLocaleString()} characters</TableCell>
                      </TableRow>
                      {recommendation.analysis.word_count && (
                        <TableRow>
                          <TableCell><strong>Word Count</strong></TableCell>
                          <TableCell>{recommendation.analysis.word_count.toLocaleString()} words</TableCell>
                        </TableRow>
                      )}
                      {recommendation.analysis.sentence_count && (
                        <TableRow>
                          <TableCell><strong>Sentences</strong></TableCell>
                          <TableCell>{recommendation.analysis.sentence_count.toLocaleString()}</TableCell>
                        </TableRow>
                      )}
                      {recommendation.analysis.paragraph_count && (
                        <TableRow>
                          <TableCell><strong>Paragraphs</strong></TableCell>
                          <TableCell>{recommendation.analysis.paragraph_count.toLocaleString()}</TableCell>
                        </TableRow>
                      )}
                      {recommendation.analysis.complexity_score !== undefined && (
                        <TableRow>
                          <TableCell><strong>Complexity Score</strong></TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {recommendation.analysis.complexity_score.toFixed(2)}
                              <Chip
                                label={
                                  recommendation.analysis.complexity_score > 0.7 ? 'High' :
                                  recommendation.analysis.complexity_score > 0.4 ? 'Medium' : 'Low'
                                }
                                size="small"
                                color={
                                  recommendation.analysis.complexity_score > 0.7 ? 'error' :
                                  recommendation.analysis.complexity_score > 0.4 ? 'warning' : 'success'
                                }
                              />
                            </Box>
                          </TableCell>
                        </TableRow>
                      )}
                      {recommendation.analysis.structure_score !== undefined && (
                        <TableRow>
                          <TableCell><strong>Structure Score</strong></TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {recommendation.analysis.structure_score.toFixed(2)}
                              <Chip
                                label={
                                  recommendation.analysis.structure_score > 0.5 ? 'Well-structured' :
                                  recommendation.analysis.structure_score > 0.2 ? 'Some structure' : 'Minimal structure'
                                }
                                size="small"
                                color={
                                  recommendation.analysis.structure_score > 0.5 ? 'success' :
                                  recommendation.analysis.structure_score > 0.2 ? 'warning' : 'default'
                                }
                              />
                            </Box>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </AccordionDetails>
            </Accordion>
          )}
        </Box>
      ) : (
        <Alert severity="info" sx={{ textAlign: 'center' }}>
          <Typography variant="body1">
            Select a use case above to get personalized chunking recommendations
          </Typography>
          <Button
            variant="contained"
            startIcon={<RecommendIcon />}
            onClick={() => onRefresh && onRefresh(selectedUseCase)}
            disabled={loading}
            sx={{ mt: 2 }}
          >
            Get Recommendations
          </Button>
        </Alert>
      )}
    </Box>
  );
};

export default RecommendationPanel;
