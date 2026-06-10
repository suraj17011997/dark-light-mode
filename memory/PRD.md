# APEX Underwriting — Insurance Policy Operations Platform

## Problem Statement
Build an enterprise insurance platform/dashboard covering:
1. Full policy lifecycle (Submission → Market Clearance → Quoting → Proposal → Binding → Issuance → Policy Checking → Released)
2. AI-Powered Policy Checking module with 8-agent workflow validating issued policies against source-of-truth

## User Personas
- Underwriter, Underwriting Assistant, Policy Processor, Quoting Specialist, Broker

## Core Requirements
- Visualize entire policy lifecycle pipeline
- Each stage has dedicated workbench
- AI policy checking with agentic workflow + discrepancy management
- Decision engine (Auto Clear / Review / Escalate / Block Release)
- Multi-line: CGL, Commercial Auto, Commercial Property, Workers Comp

## Implemented (2026-02-10)
- Backend: FastAPI + Mongo with 8 endpoints (kpis, pipeline, policies CRUD, check, decision, exceptions, meta, explain via Claude Sonnet)
- 20 seeded policies across all stages and 4 LOBs
- AI agent simulation (8 agents) with realistic discrepancies & severity-based decision engine
- Pages: Dashboard, Lifecycle Pipeline (Kanban), Policies, Policy Detail, Submissions, **Market Clearance**, **Quoting & Rating**, **Binding**, **Policy Checking Workbench** (flagship split-pane), Exceptions
- Real Claude integration for "Explain this discrepancy" AI drawer
- Modern enterprise Swiss/high-contrast design (Chivo + IBM Plex Sans)

## Backlog
- P1: File upload (real ACORD PDFs + OCR)
- P1: Real-time agent execution via SSE streaming
- P2: Auth + role-based views
- P2: Audit log page
- P2: Reports & analytics (cycle time, exception trends)
- P2: Endorsement & renewal workflows
