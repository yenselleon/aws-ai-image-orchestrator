# Product Guidelines

## Communication Style & Tone
- **Professional & Technical:** Use precise terminology for infrastructure and AI processes. Focus on clarity and accuracy.
- **Structured Responses:** System messages and API responses should follow strict schemas to ensure integration reliability.
- **Contextual Logging:** Errors and status updates should provide sufficient technical detail for debugging without exposing secrets.

## Performance & Scalability
- **Serverless First:** All components must be designed for event-driven execution and horizontal scalability using AWS Lambda and Step Functions.
- **Efficiency:** Optimize image processing payloads and AI prompt tokens to minimize latency and costs.
- **Resiliency:** Implement robust retry logic and contingency plans (e.g., fallback models in Bedrock) for external AI service failures.

## Security & Reliability
- **Least Privilege:** Follow IAM best practices for all service-to-service communication.
- **Input Validation:** Strictly validate all incoming data and tokens before triggering expensive or sensitive processing workflows.
- **Consistency:** Maintain consistent naming conventions across CDK stacks and cloud resources.
