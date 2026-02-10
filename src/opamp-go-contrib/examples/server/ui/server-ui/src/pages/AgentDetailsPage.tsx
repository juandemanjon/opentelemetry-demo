import {
  Typography,
  Box,
  CircularProgress,
  Alert,
  Paper,
  Grid,
  Chip,
  Divider,
  Tabs,
  Tab,
  Button,
  TextField,
} from '@mui/material'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAgents } from '../hooks/useAgents'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`agent-tabpanel-${index}`}
      aria-labelledby={`agent-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 0 }}>{children}</Box>}
    </div>
  )
}

export default function AgentDetailsPage() {
  const { agentId } = useParams<{ agentId: string }>()
  const { data: agents, isLoading, isError, error } = useAgents()
  const [tabValue, setTabValue] = useState(0)
  const [additionalConfig, setAdditionalConfig] = useState('')

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (isError) {
    return (
      <Box sx={{ width: '100%' }}>
        <Alert severity="error" sx={{ mt: 2 }}>
          Failed to load agent: {error instanceof Error ? error.message : 'Unknown error'}
        </Alert>
      </Box>
    )
  }

  const agent = agents?.find(a => a.id === agentId)

  if (!agent) {
    return (
      <Box sx={{ width: '100%' }}>
        <Alert severity="warning">
          Agent not found
        </Alert>
      </Box>
    )
  }

  // Get effective config from agent data or use placeholder
  const effectiveConfig = agent.effectiveConfig || 'No configuration reported by agent'

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Instance ID: <Box component="span" fontFamily="monospace">{agent.instanceId}</Box>
      </Typography>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="agent details tabs">
          <Tab label="Overview" />
          <Tab label="Configuration" />
        </Tabs>
      </Box>

      {/* Overview Tab */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={1}>
          {/* Left Column - Agent Information and Capabilities */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2, mb: 2 }}>
              {/* Instance Information */}
              <Typography variant="h6" gutterBottom>
                Instance Information
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Box sx={{ mb: 1.5 }}>
                <Typography variant="caption" color="text.secondary">
                  Instance ID
                </Typography>
                <Typography variant="body1" fontFamily="monospace" sx={{ wordBreak: 'break-all' }}>
                  {agent.instanceId}
                </Typography>
              </Box>
              <Box sx={{ mb: 1.5 }}>
                <Typography variant="caption" color="text.secondary">
                  Sequence Number
                </Typography>
                <Typography variant="body1" fontFamily="monospace">
                  {agent.sequenceNum ?? '-'}
                </Typography>
              </Box>

              {/* Service Information */}
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Service Information
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Service Name
                </Typography>
                <Typography variant="body1">
                  {agent.serviceName}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Service Instance ID
                </Typography>
                <Typography variant="body1" fontFamily="monospace" sx={{ wordBreak: 'break-all' }}>
                  {agent.serviceInstanceId || '-'}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Service Namespace
                </Typography>
                <Typography variant="body1">
                  {agent.serviceNamespace || '-'}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Version
                </Typography>
                <Typography variant="body1">
                  {agent.version}
                </Typography>
              </Box>
              <Box sx={{ mb: 1.5 }}>
                <Typography variant="caption" color="text.secondary">
                  Health Status
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  {agent.health ? (
                    <Chip
                      label={agent.health}
                      color={agent.health.includes('OK') || agent.health === 'Healthy' ? 'success' : 'warning'}
                      size="small"
                    />
                  ) : (
                    <Typography variant="body1">-</Typography>
                  )}
                </Box>
              </Box>
            </Paper>

            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Capabilities
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Agent Capabilities (Bitmask: {agent.capabilitiesRaw})
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {agent.capabilities.length > 0 ? (
                  agent.capabilities.map((cap) => (
                    <Chip key={cap} label={cap} size="small" variant="outlined" />
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No capabilities reported
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Right Column - Host Information and Attributes */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2, mb: 2 }}>
              {/* Host Information */}
              <Typography variant="h6" gutterBottom>
                Host Information
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Host Name
                </Typography>
                <Typography variant="body1">
                  {agent.hostName || '-'}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Host Architecture
                </Typography>
                <Typography variant="body1">
                  {agent.hostArch || '-'}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  OS Type
                </Typography>
                <Typography variant="body1">
                  {agent.osType || '-'}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  OS Version
                </Typography>
                <Typography variant="body1">
                  {agent.osVersion || '-'}
                </Typography>
              </Box>
            </Paper>

            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Identifying Attributes
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {agent.identifyingAttributes.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {agent.identifyingAttributes.map((attr) => (
                    <Box key={attr.key}>
                      <Typography variant="caption" color="text.secondary">
                        {attr.key}
                      </Typography>
                      <Typography variant="body2" fontFamily="monospace">
                        {attr.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No identifying attributes
                </Typography>
              )}
            </Paper>

            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Non-Identifying Attributes
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {agent.nonIdentifyingAttributes.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {agent.nonIdentifyingAttributes.map((attr) => (
                    <Box key={attr.key}>
                      <Typography variant="caption" color="text.secondary">
                        {attr.key}
                      </Typography>
                      <Typography variant="body2" fontFamily="monospace">
                        {attr.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No non-identifying attributes
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Configuration Tab */}
      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Current Effective Configuration
              </Typography>
              <Box
                component="pre"
                sx={{
                  backgroundColor: 'grey.100',
                  p: 2,
                  borderRadius: 1,
                  overflow: 'auto',
                  fontSize: '0.875rem',
                  fontFamily: 'monospace',
                }}
              >
                {effectiveConfig}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Additional Configuration
              </Typography>
              <TextField
                multiline
                rows={15}
                fullWidth
                value={additionalConfig}
                onChange={(e) => setAdditionalConfig(e.target.value)}
                placeholder="Enter additional configuration..."
                sx={{ mb: 2 }}
              />
              <Button variant="contained" color="primary">
                Save and Send to Agent
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </TabPanel>
    </Box>
  )
}
