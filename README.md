# SurveyMaster

**AI-powered Insurance Survey & Claims Automation Platform**

SurveyMaster is an InsurTech platform designed to digitize and streamline insurance surveys, loss assessment and claims management. It brings surveyors, loss assessors and insurance stakeholders together through a centralized digital workflow for motor and non-motor insurance claims.

## Key Features

- **Claims management:** Claim intimation, registration and survey workflow tracking.
- **Digital surveys:** Motor and non-motor inspections and damage assessment.
- **Document management:** Upload and manage supporting documents, photographs and videos.
- **Report generation:** Generate spot and final survey reports using JasperReports.
- **Stakeholder collaboration:** Collect statements and supporting evidence through digital workflows.
- **Claims automation:** Support AI-assisted insurance workflows and reduce manual processing.
- **Compliance workflows:** Support structured documentation and insurance assessment processes.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | Java 17, Spring Boot, REST APIs |
| Persistence | Spring Data JPA, PostgreSQL |
| Reporting | JasperReports |
| Asynchronous processing | RabbitMQ |
| Document management | DMS integration, file storage |
| Stakeholder workflows | Firebase, Firestore, Cloud Functions |
| Build tools | Maven, npm |

## High-Level Architecture

```mermaid
flowchart TD
    A[Web and Mobile Clients] --> B[Spring Boot REST APIs]
    B --> C[Survey and Claims Services]
    C --> D[(Database)]
    C --> E[Document Management]
    C --> F[Report Generation]
    C --> G[Asynchronous Processing]
    C --> H[Stakeholder Workflows]
```

## Typical Workflow

1. Register an insurance claim and initiate a survey.
2. Capture inspection details, damage information and supporting evidence.
3. Collect relevant stakeholder information and statements.
4. Assess the loss and prepare survey documentation.
5. Generate and submit survey reports for further claims processing.

## Project Objectives

- Reduce paperwork and repetitive manual operations.
- Improve the efficiency of insurance survey and loss assessment workflows.
- Centralize claim information and supporting evidence.
- Improve traceability and consistency of survey documentation.
- Support digital transformation within the Indian insurance industry.

## Security and Privacy

Insurance claim information may contain sensitive personal and financial data. Never commit production credentials, API keys, customer records, claim documents or environment secrets to a public repository. Access to application data and internal services must be appropriately restricted.

## Repository Access

This README provides a high-level project overview. Source code, internal configuration, deployment instructions and production resources should be accessed only through authorized project channels.

## About

SurveyMaster — Digital insurance surveys, loss assessment and claims automation.
