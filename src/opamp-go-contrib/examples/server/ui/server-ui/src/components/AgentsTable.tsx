import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  Box,
} from '@mui/material'
import { useNavigate, useLocation } from 'react-router-dom'
import { Agent } from '../hooks/useAgents'

interface AgentsTableProps {
  agents: Agent[]
}

export default function AgentsTable({ agents }: AgentsTableProps) {
  const navigate = useNavigate()
  const location = useLocation()
  
  // Extract the last visited agent ID from location state
  const lastVisitedAgentId = (location.state as { fromAgentId?: string })?.fromAgentId
  
  // Sort agents by service name, then by instance ID for consistent ordering
  const sortedAgents = [...agents].sort((a, b) => {
    const nameCompare = a.serviceName.localeCompare(b.serviceName)
    if (nameCompare !== 0) return nameCompare
    return a.instanceId.localeCompare(b.instanceId)
  })
  
  return (
    <TableContainer component={Paper} sx={{ width: '100%' }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Instance ID</TableCell>
            <TableCell>Service Name</TableCell>
            <TableCell>Version</TableCell>
            <TableCell>Host</TableCell>
            <TableCell>OS</TableCell>
            <TableCell>Health</TableCell>
            <TableCell sx={{ width: '450px' }}>Capabilities</TableCell>
            <TableCell>Seq #</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {!sortedAgents || sortedAgents.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} align="center">
                <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                  No agents connected
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            sortedAgents.map((agent) => (
              <TableRow
                key={agent.id}
                hover
                selected={lastVisitedAgentId === agent.id}
                onClick={() => navigate(`/agents/${agent.id}`)}
                sx={{
                  '&:last-child td, &:last-child th': { border: 0 },
                  cursor: 'pointer',
                  '&.Mui-selected': {
                    backgroundColor: 'action.selected',
                  },
                  '&.Mui-selected:hover': {
                    backgroundColor: 'action.selected',
                  },
                }}
              >
                <TableCell component="th" scope="row">
                  <Typography variant="body2" fontWeight="medium" sx={{ whiteSpace: 'nowrap' }}>
                    {agent.instanceId}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{agent.serviceName}</Typography>
                  {agent.serviceNamespace && (
                    <Typography variant="caption" color="text.secondary">
                      {agent.serviceNamespace}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>{agent.version}</TableCell>
                <TableCell>
                  <Typography variant="body2">{agent.hostName || '-'}</Typography>
                  {agent.hostArch && (
                    <Typography variant="caption" color="text.secondary">
                      {agent.hostArch}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{agent.osType || '-'}</Typography>
                  {agent.osVersion && (
                    <Typography variant="caption" color="text.secondary">
                      {agent.osVersion}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  {agent.health ? (
                    <Chip
                      label={agent.health}
                      color={agent.health.includes('OK') || agent.health === 'Healthy' ? 'success' : 'warning'}
                      size="small"
                    />
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {agent.capabilities.map((cap) => (
                      <Chip key={cap} label={cap} size="small" variant="outlined" />
                    ))}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontFamily="monospace">
                    {agent.sequenceNum ?? '-'}
                  </Typography>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
