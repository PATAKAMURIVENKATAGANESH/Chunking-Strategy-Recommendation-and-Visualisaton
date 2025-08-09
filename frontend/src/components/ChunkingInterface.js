import React, { useState, useEffect } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Stack,
  Alert,
  Slider,
  Switch,
  FormControlLabel,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Settings as SettingsIcon,
  Info as InfoIcon,
  Lightbulb as RecommendIcon,
} from '@mui/icons-material';

import apiService from '../services/apiService';

const ChunkingInterface = ({ onChunk, loading, recommendation }) => {
  const [availableStrategies, setAvailableStrategies] = useState({});
  const [selectedStrategy, setSelectedStrategy] = useState('');
  const [parameters, setParameters] = useState({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    const fetchStrategies = async () => {
      try {
        const result = await apiService.getAvailableStrategies();
        setAvailableStrategies(result.strategies);
        
        // Set default strategy
        const defaultStrategy = Object.keys(result.strategies)[0];
        if (defaultStrategy) {
          setSelectedStrategy(defaultStrategy);
          setDefaultParameters(defaultStrategy, result.strategies[defaultStrategy]);
        }
      } catch (error) {
        console.error('Failed to fetch strategies:', error);
      }
    };

    fetchStrategies();
  }, []);

  // Apply recommendation when it changes
  useEffect(() => {
    if (recommendation && recommendation.primary_strategy) {
      setSelectedStrategy(recommendation.primary_strategy);
      setParameters(recommendation.parameters || {});
    }
  }, [recommendation]);

  const setDefaultParameters = (strategy, strategyInfo) => {
    const defaultParams = {};
    Object.entries(strategyInfo.parameters || {}).forEach(([key, paramInfo]) => {
      defaultParams[key] = paramInfo.default;
    });
    setParameters(defaultParams);
  };

  const handleStrategyChange = (event) => {
    const strategy = event.target.value;
    setSelectedStrategy(strategy);
    
    if (availableStrategies[strategy]) {
      setDefaultParameters(strategy, availableStrategies[strategy]);
    }
  };

  const handleParameterChange = (paramName, value) => {
    setParameters(prev => ({
      ...prev,
      [paramName]: value
    }));
  };

  const handleChunk = () => {
    if (selectedStrategy && onChunk) {
      onChunk(selectedStrategy, parameters);
    }
  };

  const applyRecommendation = () => {
    if (recommendation) {
      setSelectedStrategy(recommendation.primary_strategy);
      setParameters(recommendation.parameters || {});
    }
  };

  const renderParameterControl = (paramName, paramInfo) => {
    const value = parameters[paramName] ?? paramInfo.default;

    switch (paramInfo.type) {
      case 'int':
        if (paramName.includes('size') || paramName.includes('tokens') || paramName.includes('window')) {
          // Use slider for size-related parameters
          const min = 10;
          const max = paramName.includes('token') ? 2048 : 5000;
          return (
            <Box key={paramName} sx={{ mb: 2 }}>
              <Typography gutterBottom>
                {paramName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                <Tooltip title={paramInfo.description}>
                  <IconButton size="small">
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Typography>
              <Slider
                value={value}
                onChange={(_, newValue) => handleParameterChange(paramName, newValue)}
                min={min}
                max={max}
                step={paramName.includes('token') ? 32 : 50}
                valueLabelDisplay="auto"
                disabled={loading}
              />
              <Typography variant="body2" color="text.secondary">
                Current: {value}
              </Typography>
            </Box>
          );
        } else {
          return (
            <TextField
              key={paramName}
              label={paramName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              type="number"
              value={value}
              onChange={(e) => handleParameterChange(paramName, parseInt(e.target.value) || 0)}
              fullWidth
              margin="normal"
              size="small"
              disabled={loading}
              helperText={paramInfo.description}
            />
          );
        }

      case 'float':
        return (
          <Box key={paramName} sx={{ mb: 2 }}>
            <Typography gutterBottom>
              {paramName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              <Tooltip title={paramInfo.description}>
                <IconButton size="small">
                  <InfoIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Typography>
            <Slider
              value={value}
              onChange={(_, newValue) => handleParameterChange(paramName, newValue)}
              min={0}
              max={1}
              step={0.05}
              valueLabelDisplay="auto"
              disabled={loading}
            />
            <Typography variant="body2" color="text.secondary">
              Current: {value}
            </Typography>
          </Box>
        );

      case 'bool':
        return (
          <FormControlLabel
            key={paramName}
            control={
              <Switch
                checked={value}
                onChange={(e) => handleParameterChange(paramName, e.target.checked)}
                disabled={loading}
              />
            }
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {paramName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                <Tooltip title={paramInfo.description}>
                  <IconButton size="small">
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            }
          />
        );

      case 'str':
        return (
          <TextField
            key={paramName}
            label={paramName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            value={value}
            onChange={(e) => handleParameterChange(paramName, e.target.value)}
            fullWidth
            margin="normal"
            size="small"
            disabled={loading}
            helperText={paramInfo.description}
          />
        );

      case 'list':
        return (
          <TextField
            key={paramName}
            label={paramName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            value={Array.isArray(value) ? value.join(', ') : value}
            onChange={(e) => handleParameterChange(paramName, e.target.value.split(', '))}
            fullWidth
            margin="normal"
            size="small"
            disabled={loading}
            helperText={`${paramInfo.description} (comma-separated)`}
          />
        );

      default:
        return (
          <TextField
            key={paramName}
            label={paramName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            value={value}
            onChange={(e) => handleParameterChange(paramName, e.target.value)}
            fullWidth
            margin="normal"
            size="small"
            disabled={loading}
            helperText={paramInfo.description}
          />
        );
    }
  };

  const currentStrategy = availableStrategies[selectedStrategy];

  return (
    <Box>
      {/* Recommendation Alert */}
      {recommendation && (
        <Alert 
          severity="info" 
          sx={{ mb: 2 }}
          action={
            <Button 
              color="inherit" 
              size="small" 
              onClick={applyRecommendation}
              startIcon={<RecommendIcon />}
            >
              Apply
            </Button>
          }
        >
          <Typography variant="body2">
            <strong>Recommended:</strong> {recommendation.primary_strategy} 
            {recommendation.confidence && (
              <Chip 
                label={`${Math.round(recommendation.confidence * 100)}% confidence`}
                size="small"
                sx={{ ml: 1 }}
              />
            )}
          </Typography>
          {recommendation.reasoning && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {recommendation.reasoning}
            </Typography>
          )}
        </Alert>
      )}

      {/* Strategy Selection */}
      <FormControl fullWidth margin="normal">
        <InputLabel>Chunking Strategy</InputLabel>
        <Select
          value={selectedStrategy}
          onChange={handleStrategyChange}
          disabled={loading}
        >
          {Object.entries(availableStrategies).map(([key, strategy]) => (
            <MenuItem key={key} value={key}>
              <Box>
                <Typography variant="body1">{strategy.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {strategy.description}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Current Strategy Info */}
      {currentStrategy && (
        <Alert severity="info" sx={{ my: 2 }}>
          <Typography variant="body2">
            <strong>{currentStrategy.name}:</strong> {currentStrategy.description}
          </Typography>
        </Alert>
      )}

      {/* Parameters */}
      {currentStrategy && currentStrategy.parameters && (
        <Accordion expanded={showAdvanced} onChange={() => setShowAdvanced(!showAdvanced)}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <SettingsIcon sx={{ mr: 1 }} />
            <Typography>Parameters</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box>
              {Object.entries(currentStrategy.parameters).map(([paramName, paramInfo]) =>
                renderParameterControl(paramName, paramInfo)
              )}
            </Box>
          </AccordionDetails>
        </Accordion>
      )}

      {/* Current Parameters Display */}
      {Object.keys(parameters).length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Current Parameters:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {Object.entries(parameters).map(([key, value]) => (
              <Chip
                key={key}
                label={`${key}: ${Array.isArray(value) ? value.join(', ') : value}`}
                size="small"
                variant="outlined"
              />
            ))}
          </Stack>
        </Box>
      )}

      {/* Chunk Button */}
      <Button
        variant="contained"
        onClick={handleChunk}
        disabled={!selectedStrategy || loading}
        startIcon={<PlayIcon />}
        fullWidth
        size="large"
        sx={{ mt: 3 }}
      >
        {loading ? 'Processing...' : 'Generate Chunks'}
      </Button>
    </Box>
  );
};

export default ChunkingInterface;
