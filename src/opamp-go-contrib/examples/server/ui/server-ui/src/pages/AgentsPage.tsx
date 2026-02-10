import {
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material'
import { useAgents } from '../hooks/useAgents'
import AgentsTable from '../components/AgentsTable'

export default function AgentsPage() {
  const { data: agents, isLoading, isError, error } = useAgents()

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
        <Typography variant="h4" gutterBottom>
          Connected Agents
        </Typography>
        <Alert severity="error" sx={{ mt: 2 }}>
          Failed to load agents: {error instanceof Error ? error.message : 'Unknown error'}
        </Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Connected Agents
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Manage and monitor all OpAMP agents connected to this server
      </Typography>

      <AgentsTable agents={agents || []} />
    </Box>
  )
}
