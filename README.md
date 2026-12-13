# Outlook Integrated Smart AI Project Management Dashboard

An AI-powered desktop application that integrates with Microsoft Outlook 2016 to identify meetings, extract important project information, track deadlines and action items, and assist project managers through a centralized dashboard.

## Overview

The Outlook Integrated Smart AI Project Management Dashboard aims to reduce manual project-management work by processing emails and calendar invitations from Microsoft Outlook.

The system uses Natural Language Processing (NLP) and automated scheduling to identify meeting-related information, extract important details, maintain centralized records, and generate reminders for upcoming deadlines and missing documents.

The application is designed as a Windows desktop application, with local data processing and storage as the default approach.

## Problem Statement

Project managers often receive a large volume of emails containing meeting invitations, deadlines, action items, and document requests. Manually reviewing these emails and tracking important information can be time-consuming and may result in missed deadlines or forgotten tasks.

This project proposes an intelligent assistant that automates email analysis, information extraction, record management, and reminder generation.

## Project Objectives

- Detect meeting-related and deadline-related emails with a target accuracy of at least 90%.
- Extract important information such as subjects, dates, times, participants, agendas, and action items.
- Achieve a target precision and recall of at least 85% for information extraction.
- Maintain centralized records using SQLite and Excel logging.
- Generate timely alerts and follow-up reminders.
- Validate the system using at least 100 test emails.

## Key Features (Planned)

- Outlook 2016 email and calendar integration.
- AI-based email classification.
- Meeting and deadline information extraction.
- Action-item and document tracking.
- Centralized SQLite database.
- Excel-based record logging.
- Automated deadline reminders and alerts.
- Follow-up email draft generation.
- Manager approval before sending follow-up emails.
- Desktop dashboard for project monitoring.

## Technology Stack (Proposed)

| Component | Technology |
|---|---|
| Programming Language | Python |
| Outlook Integration | pywin32 |
| NLP | spaCy |
| Date and Time Extraction | dateparser |
| Machine Learning | Scikit-learn |
| Database | SQLite |
| Excel Logging | openpyxl |
| Task Scheduling | APScheduler |
| Desktop GUI | PyQt |
| Testing | pytest |

## Proposed System Workflow

1. Connect to Microsoft Outlook 2016.
2. Collect emails and calendar invitations.
3. Classify emails according to their relevance.
4. Extract meetings, deadlines, participants, and action items.
5. Store structured information in SQLite.
6. Maintain corresponding Excel logs.
7. Monitor deadlines and missing documents.
8. Generate alerts and follow-up drafts.
9. Display relevant information through the desktop dashboard.
10. Require manager approval before sending follow-up emails.

## Project Structure

```text
outlook-smart-ai-dashboard/
│
├── ai_engine/
├── outlook_integration/
├── database/
├── dashboard/
├── scheduler/
├── tests/
├── docs/
│
├── main.py
├── requirements.txt
├── .gitignore
└── README.md
```

*The structure will evolve as development progresses.*

## Team Members and Responsibilities

| Member | Responsibility |
|---|---|
| Muhammad Shayan Haider | AI and extraction engine, email classification, model evaluation, project coordination |
| Muhammad Hamza Anis | Outlook integration, database and Excel logging |
| Hashir Junaid | Dashboard, settings module and user interface |
| Kumail Mehdi | Scheduler, alerts, follow-up module, testing and QA, documentation |

All members will participate in requirements analysis, design reviews, system integration, and final documentation.

## Development Methodology

The project will follow an Agile iterative development approach with two-week sprints.

Development will include requirements analysis, design, module implementation, integration, testing, evaluation, and refinement.

## Project Timeline

| Phase | Planned Activity |
|---|---|
| Month 1 | Requirements, research and design |
| Month 2 | Outlook integration and email collection |
| Month 3 | Classification and information extraction |
| Month 4 | Database, Excel logging and evaluation |
| Month 5 | Alerts and reminders |
| Month 6 | Dashboard and follow-up module |
| Month 7 | Integration and testing |
| Month 8 | Optimization, documentation and defense |

## Project Status

**Status:** Initial setup / Development not started.

This repository will contain the source code, documentation, testing resources, and development history of the Final Year Project.

## Privacy

The proposed system is designed to process and store email data locally by default. Real emails and sensitive personal information must not be committed to this public repository.

## Institution

Sir Syed University of Engineering & Technology  
Department of Computer Science and Information Technology

**Project Supervisor:** Miss Yusra Khalid
