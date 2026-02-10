import { Typography } from '@mui/material'

export default function Dashboard() {
  return (
    <>
      <Typography variant="h4" gutterBottom>
        Welcome to OpAMP Server UI
      </Typography>
      <Typography variant="body1" color="text.secondary">
        This is the dashboard for managing your OpAMP server and connected agents.
      </Typography>
    </>
  )
}
