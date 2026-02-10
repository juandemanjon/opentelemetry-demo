import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import DashboardIcon from '@mui/icons-material/Dashboard'
import DevicesIcon from '@mui/icons-material/Devices'
import InfoIcon from '@mui/icons-material/Info'
import Dashboard from './pages/Dashboard'
import AgentsPage from './pages/AgentsPage'
import AgentDetailsPage from './pages/AgentDetailsPage'

const drawerWidth = 240

function Navigation() {
  const location = useLocation()

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Agents', icon: <DevicesIcon />, path: '/agents' },
  ]

  // Add Agent Details menu item if we're viewing an agent OR if we came from an agent
  const agentIdMatch = location.pathname.match(/^\/agents\/([^/]+)$/)
  const lastVisitedAgentId = (location.state as { fromAgentId?: string })?.fromAgentId
  
  const selectedAgentId = agentIdMatch ? agentIdMatch[1] : lastVisitedAgentId
  
  if (selectedAgentId) {
    menuItems.push({
      text: 'Agent Details',
      icon: <InfoIcon />,
      path: `/agents/${selectedAgentId}`,
    })
  }

  const isSelected = (path: string) => {
    return location.pathname === path
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          top: '64px',
        },
      }}
    >
      <List>
        {menuItems.map((item) => {
          // Pass the selected agent ID to maintain context
          const state = item.path === '/agents' && selectedAgentId 
            ? { fromAgentId: selectedAgentId } 
            : undefined
          
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                component={Link}
                to={item.path}
                state={state}
                selected={isSelected(item.path)}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </Drawer>
  )
}

function AppContent() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            OpAMP Server Dashboard
          </Typography>
        </Toolbar>
      </AppBar>
      <Box sx={{ display: 'flex', flex: 1, mt: '64px' }}>
        <Navigation />
        <Box
          component="main"
          sx={{ flexGrow: 1, p: 3, width: `calc(100% - ${drawerWidth}px)` }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/agents/:agentId" element={<AgentDetailsPage />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  )
}

function App() {
  // Determine basename from current URL path (e.g., /opamp/ -> /opamp)
  const basename = window.location.pathname.split('/').slice(0, 2).join('/')
  
  return (
    <BrowserRouter basename={basename || '/'}>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
