import { useQuery } from '@tanstack/react-query'
import { ResponseEnvelope, StatusError } from '@opamp-ui/common'
import { config } from '../config'

export interface AgentAttribute {
  key: string
  value: string
}

export interface Agent {
  // Server-assigned identifier
  id: string
  instanceId: string // Server UUID for this agent connection
  
  // Identifying Attributes (OpAMP spec - uniquely identify an agent instance)
  serviceName: string // service.name (required)
  serviceNamespace?: string // service.namespace (optional)
  serviceInstanceId?: string // service.instance.id (recommended)
  version: string // service.version
  
  // Non-Identifying Attributes (OpAMP spec - describe the agent but don't uniquely identify it)
  hostName?: string // host.name
  hostArch?: string // host.arch
  osType?: string // os.type
  osVersion?: string // os.description
  
  // Agent capabilities and status
  capabilities: string[]
  capabilitiesRaw: number
  sequenceNum?: number
  health?: string
  effectiveConfig?: string
  
  // Raw attributes arrays
  identifyingAttributes: AgentAttribute[]
  nonIdentifyingAttributes: AgentAttribute[]
}

interface ApiAgent {
  uuid: string
  status: {
    instance_uid: string
    sequence_num?: number
    agent_description?: {
      identifying_attributes?: Array<{
        key: string
        value: { Value: { StringValue: string } }
      }>
      non_identifying_attributes?: Array<{
        key: string
        value: { Value: { StringValue: string } }
      }>
    }
    capabilities?: number
    health?: {
      healthy?: boolean
      status?: string
    }
    effective_config?: {
      config_map?: {
        config_map?: {
          [key: string]: {
            body?: string
          }
        }
      }
    }
  }
}

// OpAMP Agent Capabilities bitmask
const AGENT_CAPABILITIES = {
  0x00000001: 'ReportsStatus',
  0x00000002: 'AcceptsRemoteConfig',
  0x00000004: 'ReportsEffectiveConfig',
  0x00000008: 'AcceptsRestartCommand',
  0x00000010: 'ReportsHealth',
  0x00000020: 'ReportsRemoteConfig',
  0x00000040: 'AcceptsOpAMPConnectionSettings',
  0x00000080: 'AcceptsOtherConnectionSettings',
  0x00000100: 'AcceptsPackages',
  0x00000200: 'ReportsPackageStatuses',
  0x00000400: 'ReportsOwnTraces',
  0x00000800: 'ReportsOwnMetrics',
  0x00001000: 'ReportsOwnLogs',
  0x00002000: 'AcceptsOpAMPConnectionSettingsRequest',
  0x00004000: 'ReportsAvailableComponents',
}

const getAttributeValue = (attributes: any[] | undefined, key: string): string => {
  if (!attributes) return ''
  const attr = attributes.find(a => a.key === key)
  return attr?.value?.Value?.StringValue || ''
}

const decodeCapabilities = (capabilitiesBitmask: number): string[] => {
  const capabilities: string[] = []
  
  for (const [mask, name] of Object.entries(AGENT_CAPABILITIES)) {
    const maskNum = parseInt(mask)
    if ((capabilitiesBitmask & maskNum) === maskNum) {
      capabilities.push(name)
    }
  }
  
  return capabilities
}

const transformAgent = (apiAgent: ApiAgent): Agent => {
  const identifyingAttrs = apiAgent.status.agent_description?.identifying_attributes || []
  const nonIdentifyingAttrs = apiAgent.status.agent_description?.non_identifying_attributes || []
  const capabilitiesRaw = apiAgent.status.capabilities || 0
  
  // Extract effective config - typically stored in config_map
  let effectiveConfig: string | undefined
  const configMap = apiAgent.status.effective_config?.config_map?.config_map
  if (configMap) {
    // Get the first config body (usually there's one main config)
    const configKeys = Object.keys(configMap)
    if (configKeys.length > 0) {
      const encodedBody = configMap[configKeys[0]]?.body
      if (encodedBody) {
        // Decode base64 to string
        try {
          effectiveConfig = atob(encodedBody)
        } catch (e) {
          console.error('Failed to decode config body:', e)
          effectiveConfig = encodedBody // Fallback to raw if decode fails
        }
      }
    }
  }
  
  // Transform attributes to simpler format
  const transformAttributes = (attrs: any[]): AgentAttribute[] => {
    return attrs.map(attr => ({
      key: attr.key,
      value: attr.value?.Value?.StringValue || ''
    }))
  }
  
  return {
    // Server-assigned identifier
    id: apiAgent.uuid,
    instanceId: apiAgent.uuid,
    
    // Identifying Attributes
    serviceName: getAttributeValue(identifyingAttrs, 'service.name') || 'unknown',
    serviceNamespace: getAttributeValue(identifyingAttrs, 'service.namespace') || undefined,
    serviceInstanceId: getAttributeValue(identifyingAttrs, 'service.instance.id') || undefined,
    version: getAttributeValue(identifyingAttrs, 'service.version') || 'unknown',
    
    // Non-Identifying Attributes
    hostName: getAttributeValue(nonIdentifyingAttrs, 'host.name') || undefined,
    hostArch: getAttributeValue(nonIdentifyingAttrs, 'host.arch') || undefined,
    osType: getAttributeValue(nonIdentifyingAttrs, 'os.type') || undefined,
    osVersion: getAttributeValue(nonIdentifyingAttrs, 'os.description') || undefined,
    
    // Capabilities and status
    capabilities: decodeCapabilities(capabilitiesRaw),
    capabilitiesRaw,
    sequenceNum: apiAgent.status.sequence_num,
    health: apiAgent.status.health?.status || (apiAgent.status.health?.healthy ? 'Healthy' : undefined),
    effectiveConfig,
    
    // Raw attributes
    identifyingAttributes: transformAttributes(identifyingAttrs),
    nonIdentifyingAttributes: transformAttributes(nonIdentifyingAttrs),
  }
}

const fetchAgents = async (): Promise<Agent[]> => {
  // Get base path from URL (e.g., /opamp) and construct absolute API path
  const basePath = window.location.pathname.split('/').slice(0, 2).join('/')
  const url = config.apiBaseUrl ? `${config.apiBaseUrl}/agents` : `${basePath}/api/agents`
  const response = await fetch(url)
  
  if (!response.ok) {
    throw new Error('Failed to fetch agents')
  }
  
  const envelope: ResponseEnvelope<ApiAgent[]> = await response.json()
  
  // Check if the response status is OK
  if (envelope.status && envelope.status.code !== 'OK') {
    throw new StatusError(envelope.status)
  }
  
  // Transform the agents from the envelope data
  if (envelope.data && Array.isArray(envelope.data)) {
    return envelope.data.map(transformAgent)
  }
  
  return []
}

export const useAgents = () => {
  return useQuery({
    queryKey: ['agents'],
    queryFn: fetchAgents,
    refetchInterval: 5000, // Refetch every 5 seconds to keep data fresh
  })
}
