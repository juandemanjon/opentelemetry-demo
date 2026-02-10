/**
 * Generic request envelope
 * Used for sending data to the server
 */
export interface RequestEnvelope<T = unknown> {
  /**
   * The request payload data
   */
  data: T;

  /**
   * Optional metadata about the request
   */
  meta?: Meta;
}

/**
 * Generic response envelope
 * Used for receiving data from the server
 */
export interface ResponseEnvelope<T = unknown> {
  /**
   * The response data
   */
  data: T;

  /**
   * Response status information
   */
  status: Status;

  /**
   * Optional metadata about the response
   */
  meta?: Meta;
}

/**
 * WebSocket stream message envelope
 * Used for bidirectional streaming communication
 */
export interface StreamEnvelope<T = unknown> {
  /**
   * Message type (e.g., 'data', 'error', 'ping', 'pong', 'subscribe', 'unsubscribe')
   */
  type: string;

  /**
   * The stream message data
   */
  data: T;

  /**
   * Optional status for error or acknowledgment messages
   */
  status?: Status;

  /**
   * Optional metadata about the stream message
   */
  meta?: Meta;
}

/**
 * API response status
 */
export interface Status {
    code: string;
    message: string;
    details?: unknown;
}

/**
 * Custom error class that includes the full Status object
 */
export class StatusError extends Error {
  public readonly status: Status;

  constructor(status: Status) {
    super(`${status.code}: ${status.message}`);
    this.name = 'StatusError';
    this.status = status;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (typeof (Error as any).captureStackTrace === 'function') {
      (Error as any).captureStackTrace(this, StatusError);
    }
  }
}

/**
 * Optional metadata for API responses
 */
export interface Meta {
  /**
   * Timestamp of the response
   */
  timestamp?: string;

  /**
   * W3C Trace Context traceparent header
   * Format: version-trace-id-parent-id-trace-flags
   * Example: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
   */
  traceparent?: string;

  /**
   * W3C Trace Context tracestate header
   * Vendor-specific trace context
   * Example: congo=t61rcWkgMzE
   */
  tracestate?: string;

}

/*
 * HELPER FUNCTIONS (kept for future reference)
 * 
 * These are optional convenience functions for creating envelopes.
 * You can also create envelopes directly using object literals.
 * 
 * // Request envelope
 * export function createRequestEnvelope<T>(
 *   data: T,
 *   meta?: Meta
 * ): RequestEnvelope<T> {
 *   return { data, meta };
 * }
 * 
 * // Success response envelope
 * export function createSuccessResponse<T>(
 *   data: T,
 *   meta?: Meta
 * ): ResponseEnvelope<T> {
 *   return {
 *     data,
 *     status: { code: 'OK', message: 'success' },
 *     meta,
 *   };
 * }
 * 
 * // Error response envelope
 * export function createErrorResponse(
 *   statusCode: string,
 *   message: string,
 *   details?: unknown,
 *   meta?: Meta
 * ): ResponseEnvelope<null> {
 *   return {
 *     data: null,
 *     status: { code: statusCode, message, details },
 *     meta,
 *   };
 * }
 * 
 * // Stream message envelope
 * export function createStreamMessage<T>(
 *   type: string,
 *   data: T,
 *   status?: Status,
 *   meta?: Meta
 * ): StreamEnvelope<T> {
 *   return { type, data, status, meta };
 * }
 */
