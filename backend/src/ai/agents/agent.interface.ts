import type { z } from "zod";

// ============================================================
// AI Agent Interface
// ============================================================
// Defines the contract for all specialized agents in the system.
// Each agent focuses on a specific aspect of website generation.
// ============================================================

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
  | "self-healing";

// Agent result type - standardized across all agents
export interface AgentResult<T = any> {
  success: boolean;
  agent: AgentType;
  output?: T;
  design?: any; // Design JSON output
  message: string;
  error?: string;
  executionTime: number;
  tokensUsed?: number;
}

// Agent configuration interface
export interface AgentConfig {
  name: string;
  description: string;
  agentType: AgentType;
  model: string;
  temperature: number;
  maxTokens: number;
  timeout: number;
}

// Base agent class - provides common functionality
export abstract class BaseAgent {
  protected config: AgentConfig;
  protected readonly startTime = Date.now();

  constructor(config: AgentConfig) {
    this.config = config;
  }

  // Abstract method - each agent implements its own logic
  abstract execute(
    input: Record<string, unknown>
  ): Promise<AgentResult>;

  // Get execution time
  getExecutionTime(): number {
    return Date.now() - this.startTime;
  }

  // Common: validate design JSON
  validateDesign(design: any): boolean {
    try {
      // Basic validation - design must have required fields
      return (
        design &&
        typeof design === "object" &&
        design.id &&
        design.name
      );
    } catch {
      return false;
    }
  }

  // Common: format output message
  formatMessage(
    success: boolean,
    overrideMessage?: string
  ): string {
    if (overrideMessage) {
      return overrideMessage;
    }
    return success
      ? `✅ ${this.config.name} completed successfully`
      : `❌ ${this.config.name} failed`;
  }

  // Common: create success result
  successResult<T>(output: T, design?: any): AgentResult<T> {
    return {
      success: true,
      agent: this.config.agentType,
      output,
      design,
      message: this.formatMessage(true),
      executionTime: this.getExecutionTime(),
    };
  }

  // Common: create error result
  errorResult<T>(error: string): AgentResult<T> {
    return {
      success: false,
      agent: this.config.agentType,
      output: undefined as T,
      message: this.formatMessage(false),
      error,
      executionTime: this.getExecutionTime(),
    };
  }
}

// Agent execution pipeline - for chaining agents
export interface AgentPipelineConfig {
  agents: AgentType[];
  parallel?: boolean;
  retryOnFailure?: boolean;
  maxRetries?: number;
}

export type AgentPipeline = (
  input: Record<string, unknown>
) => Promise<AgentResult[]>;

// Export types
export { BaseAgent, AgentType, AgentConfig, AgentResult, AgentPipelineConfig };
