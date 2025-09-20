# Code Translation Dashboard - System Design

## Overview
A full-stack application for translating code between programming languages using LLMs (via Ollama) with iterative compilation and validation until error-free code is produced.

## Architecture Components

### 1. Frontend (React)
- **Dashboard Interface**: Real-time translation progress, code editor, results display
- **Project Management**: Create, view, and manage translation projects
- **Monitoring**: Optional metrics and logs compatible with HPC policy
- **User Experience**: Responsive design with progress indicators

### 2. Backend (Spring Boot)
- **REST API**: Project management, translation requests, status updates
- **Translation Service**: Orchestrates LLM calls and compilation pipeline
- **WebSocket**: Real-time updates for translation progress
- **Security**: Authentication and authorization

### 3. LLM Integration (Ollama)
- **Translation Engine**: Code-to-code translation using LLM models
- **Validation Engine**: Code analysis and error detection
- **Model Management**: Support for multiple programming languages

### 4. Compilation Pipeline
- **Language Compilers**: Integration with various language compilers
- **Error Analysis**: Parse compilation errors and feed back to LLM
- **Iterative Process**: Continue until compilation succeeds

### 5. Monitoring
- **Metrics Collection**: Translation success rates, processing times, error rates
- **Alerting**: Use cluster-native tooling or lightweight exporters
- **Performance Tracking**: Resource usage and optimization insights

## System Flow

```
User Input → React Dashboard → Spring Boot API → Translation Service
                                                      ↓
Compilation Service ← Ollama LLM ← Code Analysis ← Translation Request
         ↓
Error Analysis → Feedback Loop → Updated Translation → Compilation
         ↓
Success → Result Storage → Real-time Update → Dashboard Display
```

## Technology Stack

### Frontend
- React 18+ with TypeScript
- Material-UI or Ant Design for components
- WebSocket client for real-time updates
- Monaco Editor for code editing
- Chart.js for metrics visualization

### Backend
- Spring Boot 3.x with Java 17+
- Spring WebFlux for reactive programming
- Spring Security for authentication
- WebSocket support for real-time communication
- JPA/Hibernate for data persistence

### Database
- PostgreSQL for primary data storage
- Redis for caching and session management

### LLM & Compilation
- Ollama for LLM integration
- Singularity/Apptainer for containerized compilers on HPC
- Optional metrics/logging per cluster policy

### Infrastructure
- Singularity/Apptainer for container execution on HPC
- Native processes for services where feasible
- NGINX for load balancing

## Data Models

### Project
- ID, Name, Description
- Source Language, Target Language
- Status (Pending, In Progress, Completed, Failed)
- Created/Updated timestamps
- User ownership

### Translation Session
- Project ID, Session ID
- Source Code, Translated Code
- Compilation Status, Error Messages
- Iteration Count, Success Flag
- Processing Time, Metrics

### User
- ID, Username, Email
- Authentication credentials
- Role-based permissions
- Activity logs

## API Endpoints

### Project Management
- `POST /api/projects` - Create new project
- `GET /api/projects` - List user projects
- `GET /api/projects/{id}` - Get project details
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

### Translation
- `POST /api/translate` - Start translation process
- `GET /api/translate/{sessionId}/status` - Get translation status
- `GET /api/translate/{sessionId}/result` - Get translation result
- `POST /api/translate/{sessionId}/retry` - Retry failed translation

### Monitoring
- `GET /api/metrics` - Get system metrics
- `GET /api/health` - Health check endpoint
- `WebSocket /ws/progress/{sessionId}` - Real-time progress updates

## Security Considerations

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting for API endpoints
- Secure WebSocket connections
- Environment variable management for secrets

## Scalability & Performance

- Horizontal scaling with load balancers
- Database connection pooling
- Caching strategies for frequently accessed data
- Asynchronous processing for long-running translations
- Resource monitoring and auto-scaling
- CDN for static assets

## Error Handling

- Comprehensive error logging
- User-friendly error messages
- Retry mechanisms for transient failures
- Circuit breaker pattern for external services
- Graceful degradation for service outages

## Testing Strategy

- Unit tests for business logic
- Integration tests for API endpoints
- End-to-end tests for user workflows
- Performance testing for scalability
- Security testing for vulnerabilities
- Load testing for concurrent users
