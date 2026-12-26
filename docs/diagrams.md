# SchemeSaathi diagrams

These diagrams describe the current prototype. GitHub renders the Mermaid blocks directly.

## UML class diagram

```mermaid
classDiagram
    class CitizenWorkspace {
        +profile
        +savedSchemeIds
        +checklistProgress
        +chatHistory
        +editProfile()
        +saveScheme()
    }
    class Scheme {
        +id
        +name
        +slug
        +state
        +category
        +status
        +description
        +benefits
        +lastVerified
    }
    class EligibilityRule {
        +field
        +operator
        +value
        +source
        +group
    }
    class SchemeAPI {
        +listSchemes()
        +getScheme()
        +checkEligibility()
        +recommendSchemes()
    }
    class SchemeRepository {
        +listSchemes()
        +initialize()
    }
    class EligibilityEvaluator {
        +evaluate()
        +evaluateConditions()
    }
    class AIAssistant {
        +retrievePassages()
        +answerQuestion()
    }
    class ChromaIndex {
        +similaritySearch()
    }
    CitizenWorkspace --> Scheme : saves by ID
    Scheme "1" o-- "0..*" EligibilityRule : criteria
    CitizenWorkspace --> SchemeAPI : requests
    SchemeAPI --> SchemeRepository : reads
    SchemeAPI --> EligibilityEvaluator : uses
    EligibilityEvaluator --> EligibilityRule : evaluates
    SchemeAPI --> AIAssistant : chat request
    AIAssistant --> ChromaIndex : retrieves from
    AIAssistant --> SchemeRepository : uses scheme context
```

This is a conceptual class view of the application modules and data. The citizen workspace is stored in the browser. The repository uses SQLite by default and supports PostgreSQL through SQLAlchemy.

## User flow diagram

```mermaid
flowchart TD
    A([Open SchemeSaathi]) --> B[Home sidebar and feature cards]
    B --> C{Choose a feature}
    C -->|Explore schemes| D[Search and filter directory]
    D --> E[View scheme details]
    E --> F[Save scheme in browser]
    E --> G[Check a specific scheme]
    C -->|Eligibility checker| H[Enter state and profile details]
    H --> I[Compare with stored rules]
    I --> J{Verified criteria complete?}
    J -->|Yes| K[Show indicative match result]
    J -->|No| L[Show more information required]
    K --> E
    L --> E
    G --> I
    C -->|Document checklist| M[View documents for saved schemes]
    M --> N[Update checklist progress]
    C -->|AI assistant| O[Ask a question]
    O --> P{AI service configured?}
    P -->|Yes| Q[Retrieve context and generate cited answer]
    P -->|No| R[Show service unavailable message]
    C -->|My profile| S[Edit local profile]
```

## Application data flow

```mermaid
flowchart LR
    U[Citizen] --> UI[React and Vite interface]
    UI <--> LS[(Browser local storage)]
    UI <-->|HTTP requests| API[FastAPI]
    API <--> DB[(SQLite or PostgreSQL)]
    API --> RULES[Eligibility evaluator]
    API --> RAG[Optional LangChain assistant]
    RAG <--> CHROMA[(Chroma index)]
    RAG <--> LLM[Configured LLM and embedding API]
    PDF[Supplied PDF] --> INDEX[Local indexing command]
    INDEX --> CHROMA
```
