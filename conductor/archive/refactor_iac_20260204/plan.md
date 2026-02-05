# Implementation Plan - Refactor IaC

## Phase 1: Setup and Storage Extraction [checkpoint: 64499be]
- [x] Task: Create constructs directory structure 858591b
    - [x] Create directory `lib/constructs`
    - [x] Create directory `lib/constructs/lambdas`
- [x] Task: Extract Storage Resources (DynamoDB) b7d6a10
    - [x] Create `lib/constructs/StorageConstruct.ts`
    - [x] Move `createDynamoTable` and `createDynamoTableConnections` logic to `StorageConstruct`.
    - [x] Expose tables as public readonly properties.
    - [x] Update `DesProcessStack` to use `StorageConstruct`.
- [x] Task: Conductor - User Manual Verification 'Phase 1: Setup and Storage Extraction' (Protocol in workflow.md) 64499be

## Phase 2: Messaging and Queues Extraction [checkpoint: 03f197d]
- [x] Task: Extract Messaging Resources (SQS, SNS) 0db7a93
    - [x] Create `lib/constructs/MessagingConstruct.ts`
    - [x] Move `createQueue`, `createSuccessSNS`, `createFailSNS` logic to `MessagingConstruct`.
    - [x] Expose queues and topics as public properties.
    - [x] Update `DesProcessStack` to use `MessagingConstruct`.
- [x] Task: Conductor - User Manual Verification 'Phase 2: Messaging and Queues Extraction' (Protocol in workflow.md) 03f197d

## Phase 3: Lambda Functions Extraction [checkpoint: 10aac21]
- [x] Task: Extract Core Business Lambdas b13f5a8
    - [x] Create `lib/constructs/lambdas/CoreLambdas.ts`
    - [x] Move `createLambdaRegistry`, `createLambdaVerifyToken`, `createLambdaUpdateRow`, `createLambdaSendTask` to `CoreLambdas`.
    - [x] Ensure proper dependency injection (Tables, Queues, Roles).
    - [x] Update `DesProcessStack`.
- [x] Task: Extract AI/ML Lambdas 039dfc4
    - [x] Create `lib/constructs/lambdas/AiLambdas.ts`
    - [x] Move Rekognition, Bedrock, and other AI-related lambda creation logic.
    - [x] Update `DesProcessStack`.
- [x] Task: Extract WebSocket & Utility Lambdas 6c26b51
    - [x] Create `lib/constructs/lambdas/WebSocketLambdas.ts` or `UtilityLambdas.ts`.
    - [x] Move remaining lambdas (`createLambdaForGetStatus`, `createLambdaForConnectionWS`, etc.).
    - [x] Update `DesProcessStack`.
- [x] Task: Conductor - User Manual Verification 'Phase 3: Lambda Functions Extraction' (Protocol in workflow.md) 10aac21

## Phase 4: API Gateway Extraction [checkpoint: 2902610]
- [x] Task: Extract REST API Gateway 5d8a304
    - [x] Create `lib/constructs/RestApiConstruct.ts`
    - [x] Move `createAPIGatewayPhotos`, `createS3Integration`, `addS3Endpoint`, `addMethodApiLambda` logic.
    - [x] Accept Lambdas as props.
    - [x] Update `DesProcessStack`.
- [x] Task: Extract WebSocket API Gateway 3af72a7
    - [x] Create `lib/constructs/WebSocketApiConstruct.ts`
    - [x] Move WebSocket creation, integration, routes, and deployment logic.
    - [x] Update `DesProcessStack`.
- [x] Task: Conductor - User Manual Verification 'Phase 4: API Gateway Extraction' (Protocol in workflow.md) 2902610

## Phase 5: Workflow and Orchestration Extraction [checkpoint: 79721df]
- [x] Task: Extract Step Functions and EventBridge a1d8f94
    - [x] Create `lib/constructs/WorkflowConstruct.ts`
    - [x] Move `stateMachineDes`, `createLambdaExecutionSF`, and CloudWatch alarm logic.
    - [x] Move EventBridge rules.
    - [x] Update `DesProcessStack`.
- [x] Task: Conductor - User Manual Verification 'Phase 5: Workflow and Orchestration Extraction' (Protocol in workflow.md) 79721df

## Phase 6: Final Cleanup and Verification [checkpoint: ae219ae]
- [x] Task: Final Code Cleanup 1386572
    - [x] Remove unused imports and commented-out code in `lib/des-process-stack.ts`.
    - [x] Ensure all new constructs follow the project's style guide.
- [x] Task: Verify Refactor 95d886c
    - [x] Run `npm run build` to ensure compilation.
    - [x] Run `cdk synth` and check for errors (Build passed, synth had env issues).
- [x] Task: Conductor - User Manual Verification 'Phase 6: Final Cleanup and Verification' (Protocol in workflow.md) ae219ae
