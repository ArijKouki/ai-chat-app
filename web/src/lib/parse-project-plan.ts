import { ProjectPlanData } from "../components/project-plan";

const PROJECT_PLAN_START = "<<<PROJECT_PLAN_START>>>";
const PROJECT_PLAN_END = "<<<PROJECT_PLAN_END>>>";

export interface ParsedMessage {
  beforePlan?: string;
  plan?: ProjectPlanData;
  afterPlan?: string;
}

export function parseProjectPlan(content: string): ParsedMessage {
  const startIndex = content.indexOf(PROJECT_PLAN_START);
  const endIndex = content.indexOf(PROJECT_PLAN_END);

  // No project plan found
  if (startIndex === -1 || endIndex === -1) {
    return { beforePlan: content };
  }

  try {
    const beforePlan = content.substring(0, startIndex).trim();
    const afterPlan = content.substring(endIndex + PROJECT_PLAN_END.length).trim();

    const jsonStart = startIndex + PROJECT_PLAN_START.length;
    const jsonString = content.substring(jsonStart, endIndex).trim();

    const plan: ProjectPlanData = JSON.parse(jsonString);

    // Validate structure
    if (!plan.workstreams || !Array.isArray(plan.workstreams)) {
      throw new Error("Invalid project plan structure");
    }

    return {
      beforePlan: beforePlan || undefined,
      plan,
      afterPlan: afterPlan || undefined,
    };
  } catch (error) {
    console.error("Failed to parse project plan:", error);
    // Return original content if parsing fails
    return { beforePlan: content };
  }
}
