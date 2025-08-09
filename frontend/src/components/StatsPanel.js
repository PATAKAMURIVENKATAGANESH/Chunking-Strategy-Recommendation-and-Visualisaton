import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Divider,
} from '@mui/material';
import {
  BarChart,
  PieChart,
  Timeline,
  Assessment,
} from '@mui/icons-material';

const StatsPanel = ({ stats }) => {
  if (!stats) {
    return (
      <Box sx={{ textAlign: 'center', py: 2 }}>
        <Typography variant="body2" color="text.secondary">
          No statistics available
        </Typography>
      </Box>
    );
  }

  const formatNumber = (num) => {
    if (num === undefined || num === null) return 'N/A';
    return typeof num === 'number' ? num.toLocaleString() : num;
  };

  const formatPercentage = (ratio) => {
    if (ratio === undefined || ratio === null) return 'N/A';
    return `${(ratio * 100).toFixed(1)}%`;
  };

  const getVariabilityLevel = (std, avg) => {
    if (!std || !avg) return { level: 'Unknown', color: 'default' };
    const coefficient = std / avg;
    if (coefficient < 0.2) return { level: 'Low', color: 'success' };
    if (coefficient < 0.5) return { level: 'Medium', color: 'warning' };
    return { level: 'High', color: 'error' };
  };

  const getEfficiencyLevel = (ratio) => {
    if (!ratio) return { level: 'Unknown', color: 'default' };
    if (ratio > 0.8) return { level: 'Excellent', color: 'success' };
    if (ratio > 0.6) return { level: 'Good', color: 'info' };
    if (ratio > 0.4) return { level: 'Fair', color: 'warning' };
    return { level: 'Poor', color: 'error' };
  };

  const variability = getVariabilityLevel(stats.std_chunk_length, stats.average_chunk_length);
  const efficiency = getEfficiencyLevel(stats.coverage_ratio);

  const StatCard = ({ title, value, subtitle, icon: Icon, color = 'primary' }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Icon sx={{ color: `${color}.main`, mr: 1 }} />
          <Typography variant="h6" component="div" color={`${color}.main`}>
            {value}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <Assessment sx={{ mr: 1 }} />
        Chunking Statistics
      </Typography>

      <Grid container spacing={2}>
        {/* Basic Stats */}
        <Grid item xs={6}>
          <StatCard
            title="Total Chunks"
            value={formatNumber(stats.total_chunks)}
            icon={BarChart}
            color="primary"
          />
        </Grid>
        <Grid item xs={6}>
          <StatCard
            title="Total Characters"
            value={formatNumber(stats.total_characters)}
            icon={Timeline}
            color="secondary"
          />
        </Grid>

        {/* Length Statistics */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" gutterBottom>
                Chunk Length Distribution
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2">Average: {Math.round(stats.average_chunk_length)} chars</Typography>
                  <Chip
                    label={`${variability.level} Variability`}
                    color={variability.color}
                    size="small"
                  />
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min((stats.average_chunk_length / (stats.max_chunk_length || 1)) * 100, 100)}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Typography variant="body2" color="text.secondary">Min</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {formatNumber(stats.min_chunk_length)}
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" color="text.secondary">Median</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {formatNumber(Math.round(stats.median_chunk_length))}
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" color="text.secondary">Max</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {formatNumber(stats.max_chunk_length)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Token and Word Stats */}
        {stats.total_tokens && (
          <Grid item xs={6}>
            <StatCard
              title="Average Tokens"
              value={Math.round(stats.average_tokens_per_chunk)}
              subtitle={`Total: ${formatNumber(stats.total_tokens)}`}
              icon={PieChart}
              color="info"
            />
          </Grid>
        )}

        {stats.total_words && (
          <Grid item xs={6}>
            <StatCard
              title="Average Words"
              value={Math.round(stats.average_words_per_chunk)}
              subtitle={`Total: ${formatNumber(stats.total_words)}`}
              icon={Timeline}
              color="success"
            />
          </Grid>
        )}

        {/* Quality Metrics */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" gutterBottom>
                Quality Metrics
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2">Coverage Ratio</Typography>
                  <Chip
                    label={`${efficiency.level} Efficiency`}
                    color={efficiency.color}
                    size="small"
                  />
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={stats.coverage_ratio * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" color="text.secondary">
                  {formatPercentage(stats.coverage_ratio)} of original content covered
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Standard Deviation</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {Math.round(stats.std_chunk_length)} chars
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Consistency measure
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Compression Ratio</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {stats.compression_ratio?.toFixed(2) || 'N/A'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Storage efficiency
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Summary */}
        <Grid item xs={12}>
          <Card sx={{ bgcolor: 'background.default' }}>
            <CardContent>
              <Typography variant="subtitle2" gutterBottom>
                Summary
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Generated <strong>{stats.total_chunks}</strong> chunks with an average length of{' '}
                <strong>{Math.round(stats.average_chunk_length)}</strong> characters.
                {stats.coverage_ratio && (
                  <>
                    {' '}Coverage efficiency is <strong>{formatPercentage(stats.coverage_ratio)}</strong>
                    {' '}with <strong>{variability.level.toLowerCase()}</strong> size variability.
                  </>
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StatsPanel;
