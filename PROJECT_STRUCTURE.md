# Project Structure

```
code-translation-dashboard/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/
│   │   │   │       └── codetranslation/
│   │   │   │           ├── CodeTranslationApplication.java
│   │   │   │           ├── config/
│   │   │   │           │   ├── SecurityConfig.java
│   │   │   │           │   ├── WebSocketConfig.java
│   │   │   │           │   ├── OllamaConfig.java
│   │   │   │           │   └── ObservabilityConfig.java
│   │   │   │           ├── controller/
│   │   │   │           │   ├── ProjectController.java
│   │   │   │           │   ├── TranslationController.java
│   │   │   │           │   ├── UserController.java
│   │   │   │           │   └── MetricsController.java
│   │   │   │           ├── service/
│   │   │   │           │   ├── ProjectService.java
│   │   │   │           │   ├── TranslationService.java
│   │   │   │           │   ├── OllamaService.java
│   │   │   │           │   ├── CompilationService.java
│   │   │   │           │   ├── UserService.java
│   │   │   │           │   └── MetricsService.java
│   │   │   │           ├── repository/
│   │   │   │           │   ├── ProjectRepository.java
│   │   │   │           │   ├── TranslationSessionRepository.java
│   │   │   │           │   ├── UserRepository.java
│   │   │   │           │   └── MetricsRepository.java
│   │   │   │           ├── entity/
│   │   │   │           │   ├── Project.java
│   │   │   │           │   ├── TranslationSession.java
│   │   │   │           │   ├── User.java
│   │   │   │           │   └── Metrics.java
│   │   │   │           ├── dto/
│   │   │   │           │   ├── ProjectDto.java
│   │   │   │           │   ├── TranslationRequestDto.java
│   │   │   │           │   ├── TranslationResponseDto.java
│   │   │   │           │   └── UserDto.java
│   │   │   │           ├── websocket/
│   │   │   │           │   ├── TranslationProgressHandler.java
│   │   │   │           │   └── WebSocketEventListener.java
│   │   │   │           └── exception/
│   │   │   │               ├── GlobalExceptionHandler.java
│   │   │   │               ├── TranslationException.java
│   │   │   │               └── CompilationException.java
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       ├── application-dev.yml
│   │   │       ├── application-prod.yml
│   │   │       └── db/migration/
│   │   │           ├── V1__Create_users_table.sql
│   │   │           ├── V2__Create_projects_table.sql
│   │   │           └── V3__Create_translation_sessions_table.sql
│   │   └── test/
│   │       ├── java/
│   │       │   └── com/
│   │       │       └── codetranslation/
│   │       │           ├── controller/
│   │       │           ├── service/
│   │       │           └── integration/
│   │       └── resources/
│   │           └── application-test.yml
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── LoadingSpinner.tsx
│   │   │   │   └── ErrorBoundary.tsx
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── RegisterForm.tsx
│   │   │   │   └── ProtectedRoute.tsx
│   │   │   ├── project/
│   │   │   │   ├── ProjectList.tsx
│   │   │   │   ├── ProjectCard.tsx
│   │   │   │   ├── ProjectForm.tsx
│   │   │   │   └── ProjectDetail.tsx
│   │   │   ├── translation/
│   │   │   │   ├── CodeEditor.tsx
│   │   │   │   ├── TranslationPanel.tsx
│   │   │   │   ├── ProgressIndicator.tsx
│   │   │   │   ├── ResultDisplay.tsx
│   │   │   │   └── ErrorDisplay.tsx
│   │   │   └── monitoring/
│   │   │       ├── MetricsDashboard.tsx
│   │   │       ├── SystemHealth.tsx
│   │   │       └── PerformanceChart.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Projects.tsx
│   │   │   ├── Translation.tsx
│   │   │   ├── Monitoring.tsx
│   │   │   └── Profile.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useWebSocket.ts
│   │   │   ├── useTranslation.ts
│   │   │   └── useProjects.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   ├── projectService.ts
│   │   │   ├── translationService.ts
│   │   │   └── websocketService.ts
│   │   ├── store/
│   │   │   ├── index.ts
│   │   │   ├── authSlice.ts
│   │   │   ├── projectSlice.ts
│   │   │   └── translationSlice.ts
│   │   ├── types/
│   │   │   ├── auth.ts
│   │   │   ├── project.ts
│   │   │   ├── translation.ts
│   │   │   └── api.ts
│   │   ├── utils/
│   │   │   ├── constants.ts
│   │   │   ├── helpers.ts
│   │   │   └── validation.ts
│   │   ├── styles/
│   │   │   ├── globals.css
│   │   │   ├── components.css
│   │   │   └── themes.css
│   │   ├── App.tsx
│   │   ├── index.tsx
│   │   └── setupTests.ts
│   ├── public/
│   │   ├── index.html
│   │   ├── favicon.ico
│   │   └── manifest.json
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── .env.example
├── docker/
│   └── nginx/
│       └── nginx.conf
├── containers/
│   ├── apptainer/
│   │   ├── compiler.def
│   │   ├── backend.def
│   │   └── notes.md
│   └── ollama/
│       └── models/
├── scripts/
│   ├── setup.sh
│   ├── deploy.sh
│   ├── backup.sh
│   └── health-check.sh
├── docs/
│   ├── API.md
│   ├── DEPLOYMENT.md
│   ├── DEVELOPMENT.md
│   └── USER_GUIDE.md
├── tests/
│   ├── e2e/
│   │   ├── cypress/
│   │   └── playwright/
│   ├── load/
│   │   └── k6/
│   └── security/
│       └── zap/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── cd.yml
│       └── security.yml
├── .gitignore
├── README.md
└── LICENSE
```

## Key Components Description

### Backend (Spring Boot)
- **Controllers**: REST API endpoints for all operations
- **Services**: Business logic and orchestration
- **Repositories**: Data access layer with JPA
- **Entities**: Database models
- **DTOs**: Data transfer objects for API communication
- **WebSocket**: Real-time communication handlers
- **Configuration**: Security, database, and external service configs

### Frontend (React)
- **Components**: Reusable UI components organized by feature
- **Pages**: Main application pages/routes
- **Hooks**: Custom React hooks for state management
- **Services**: API communication and external service integration
- **Store**: Redux state management
- **Types**: TypeScript type definitions
- **Utils**: Helper functions and utilities

### Infrastructure
- **Singularity/Apptainer**: Container execution on HPC
- **Observability**: Optional, cluster-compatible exporters
- **Scripts**: Automation scripts for setup and deployment
- **CI/CD**: GitHub Actions workflows
- **Documentation**: Comprehensive project documentation

