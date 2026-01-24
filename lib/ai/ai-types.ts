
export enum AIErrorType {
  SERVICE_UNAVAILABLE = 'service_unavailable',
  TIMEOUT = 'timeout',
  INVALID_CONFIGURATION = 'invalid_configuration',
  API_ERROR = 'api_error',
  FORMAT_VALIDATION_FAILED = 'format_validation_failed',
  UNKNOWN = 'unknown',
}


export class AIError extends Error {
  constructor(
    public type: AIErrorType,
    message: string,
    public code?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AIError';
  }
}


