# Track Specification: Refactor IaC - Modularize DesProcessStack

## Overview
The goal of this track is to improve the maintainability and readability of the AWS CDK infrastructure code. Currently, `lib/des-process-stack.ts` is a monolithic file containing all resource definitions. We will refactor this by extracting logical groups of resources (DynamoDB, Lambda, API Gateway, SQS, Step Functions) into dedicated construct classes or modules.

## Goals
-   Break down `DesProcessStack` into smaller, manageable components.
-   Create reusable constructs for repeating patterns (if any).
-   Improve code organization and separation of concerns.
-   Ensure no functionality is lost or altered during the refactoring (Infrastructure logic remains the same, just reorganized).

## Scope
-   **File:** `lib/des-process-stack.ts`
-   **Target Structure:** Create a new `lib/constructs/` directory (or similar) to house the new modules.
-   **Resources to Extract:**
    -   DynamoDB Tables
    -   SQS Queues
    -   Lambda Functions (grouped by functionality if possible, e.g., API Process, Rekognition, Bedrock)
    -   API Gateway (REST and WebSocket)
    -   Step Functions & EventBridge

## Non-Goals
-   Changing the architecture or resource properties (unless required for the refactor to work).
-   Adding new features or resources.

## detailed Design
1.  **Directory Structure:**
    -   Create `lib/constructs/Storage.ts` (DynamoDB, S3 integrations if moved)
    -   Create `lib/constructs/Messaging.ts` (SQS, SNS)
    -   Create `lib/constructs/Compute.ts` (Lambda Functions) or separate files like `lib/constructs/lambdas/ApiLambdas.ts`, `lib/constructs/lambdas/AiLambdas.ts`.
    -   Create `lib/constructs/Api.ts` (API Gateway REST & WebSocket)
    -   Create `lib/constructs/Workflow.ts` (Step Functions, EventBridge)
2.  **Refactoring Pattern:**
    -   Each new file will export a class extending `Construct`.
    -   The `DesProcessStack` will instantiate these custom constructs instead of defining raw resources directly.
    -   Outputs from one construct (e.g., DynamoDB table ARN) needed by another (e.g., Lambda environment variables) will be passed as properties to the construct's constructor.

## Verification Plan
-   **CDK Diff:** Run `cdk diff` to ensure that no unexpected infrastructure changes are detected. Ideally, there should be *no* changes to the deployed resources, or only metadata/logical ID changes if unavoidable (though we will aim to preserve logical IDs where possible to prevent replacements).
-   **Build:** Ensure `npm run build` passes without errors.
