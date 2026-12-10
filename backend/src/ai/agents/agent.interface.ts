export type AgentType =
  | "project-manager"
  | "requirement-analysis"
  | "ui-designer"
  | "design-planner"
  | "frontend-developer"
  | "responsive-design"
  | "animation"
  | "accessibility"
  | "qa"
  | "self-healing"
  | "preview"
  | "export";

export interface AgentResult<T = unknown> {
  success: boolean;
  agent: AgentType;
  output?: T;
  design?: unknown;
  message: string;
  error?: string;
  executionTime: number;
  tokensUsed?: number;
}

export interface AgentConfig {
  name: string;
  description: string;
  agentType: AgentType;
  model: string;
  temperature: number;
  maxTokens: number;
  timeout: number;
}

export abstract class BaseAgent {
  protected readonly config: AgentConfig;
  private readonly startedAt = Date.now();

  constructor(config: AgentConfig) {
    this.config = config;
  }

  abstract execute(
    input: Record<string, unknown>
  ): Promise<AgentResult>;

  getExecutionTime(): number {
    return Date.now() - this.startedAt;
  }

  validateDesign(design: unknown): boolean {
    return (
      typeof design === "object" &&
      design !== null &&
      "id" in design &&
      typeof design.id === "string" &&
      "name" in design &&
      typeof design.name === "string"
    );
  }

  formatMessage(
    success: boolean,
    overrideMessage?: string
  ): string {
    if (overrideMessage) {
      return overrideMessage;
    }
    return success
      ? `${this.config.name} completed successfully`
      : `${this.config.name} failed`;
  }

  successResult<T>(output: T, design?: unknown): AgentResult<T> {
    return {
      success: true,
      agent: this.config.agentType,
      output,
      design,
      message: this.formatMessage(true),
      executionTime: this.getExecutionTime(),
    };
  }

  errorResult<T>(error: string): AgentResult<T> {
    return {
      success: false,
      agent: this.config.agentType,
      message: this.formatMessage(false),
      error,
      executionTime: this.getExecutionTime(),
    };
  }
}

export interface AgentPipelineConfig {
  agents: AgentType[];
  parallel?: boolean;
  retryOnFailure?: boolean;
  maxRetries?: number;
}

export type AgentPipeline = (
  input: Record<string, unknown>
) => Promise<AgentResult[]>;
