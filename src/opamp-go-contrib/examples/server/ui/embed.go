package ui

import "embed"

// ServerUI embeds the built server-ui static files
//
//go:embed server-ui/dist/*
var ServerUI embed.FS

// AgentUI embeds the built agent-ui static files
// Commented out for Docker builds
//
// //go:embed agent-ui/dist/*
// var AgentUI embed.FS
