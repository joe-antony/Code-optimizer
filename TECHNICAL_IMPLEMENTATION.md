# Technical Implementation Guide

## 1. Ollama Integration

### Ollama Service Configuration
```yaml
# ollama-config.yml
ollama:
  base-url: "http://ollama:11434"
  models:
    code-translation:
      name: "codellama:7b"
      temperature: 0.1
      max-tokens: 2048
    code-validation:
      name: "codellama:7b"
      temperature: 0.05
      max-tokens: 1024
  timeout: 30000
  retry-attempts: 3
```

```

## 2. Translation Pipeline Architecture

### Core Translation Service
```java
@Service
public class TranslationService {
    
    @Autowired
    private OllamaService ollamaService;
    
    @Autowired
    private CompilationService compilationService;
    
    // Optional: wire in your preferred metrics/observability (non-Prometheus)
    
    public CompletableFuture<TranslationResult> translateCode(
            TranslationRequest request) {
        
        return CompletableFuture.supplyAsync(() -> {
            TranslationSession session = createSession(request);
            
            try {
                return executeTranslationPipeline(session);
            } catch (Exception e) {
                throw new TranslationException("Translation failed", e);
            }
        });
    }
    
    private TranslationResult executeTranslationPipeline(
            TranslationSession session) {
        
        int maxIterations = 10;
        int currentIteration = 0;
        
        while (currentIteration < maxIterations) {
            // Step 1: Translate code using LLM
            String translatedCode = ollamaService.translate(
                session.getSourceCode(),
                session.getSourceLanguage(),
                session.getTargetLanguage()
            );
            
            // Step 2: Compile and validate
            CompilationResult compilationResult = compilationService.compile(
                translatedCode,
                session.getTargetLanguage()
            );
            
            if (compilationResult.isSuccess()) {
                return TranslationResult.success(translatedCode, currentIteration);
            }
            
            // Step 3: Analyze errors and retry
            String errorAnalysis = ollamaService.analyzeErrors(
                compilationResult.getErrors(),
                translatedCode,
                session.getTargetLanguage()
            );
            
            session.updateWithErrorAnalysis(errorAnalysis);
            currentIteration++;
        }
        
        return TranslationResult.failure("Max iterations reached");
    }
}
```

## 3. Compilation Service Implementation

### Multi-Language Compilation Support
```java
@Service
public class CompilationService {
    
    private final Map<String, Compiler> compilers;
    
    public CompilationService() {
        this.compilers = Map.of(
            "java", new JavaCompiler(),
            "python", new PythonCompiler(),
            "javascript", new JavaScriptCompiler(),
            "cpp", new CppCompiler(),
            "go", new GoCompiler()
        );
    }
    
    public CompilationResult compile(String code, String language) {
        Compiler compiler = compilers.get(language.toLowerCase());
        if (compiler == null) {
            throw new UnsupportedLanguageException(language);
        }
        
        return compiler.compile(code);
    }
}

@Component
public class JavaCompiler implements Compiler {
    
    @Override
    public CompilationResult compile(String code) {
        try {
            // Use Singularity/Apptainer for compilation on HPC
            // Example executes a containerized javac from an OCI image
            ProcessBuilder pb = new ProcessBuilder(
                "apptainer", "exec",
                "docker://openjdk:11-jdk",
                "javac", "-cp", "/tmp", "/tmp/Main.java"
            );
            
            Process process = pb.start();
            
            // Write code to containerized compiler stdin (adjust I/O bindings as needed)
            try (OutputStream os = process.getOutputStream()) {
                os.write(code.getBytes());
            }
            
            int exitCode = process.waitFor();
            
            if (exitCode == 0) {
                return CompilationResult.success();
            } else {
                String error = new String(process.getErrorStream().readAllBytes());
                return CompilationResult.failure(parseErrors(error));
            }
            
        } catch (Exception e) {
            return CompilationResult.failure(List.of(e.getMessage()));
        }
    }
}
```

## 4. Real-time Progress Tracking

### WebSocket Implementation
```java
@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
    
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(new TranslationProgressHandler(), "/ws/progress/{sessionId}")
                .setAllowedOrigins("*");
    }
}

@Component
public class TranslationProgressHandler extends TextWebSocketHandler {
    
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    
    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String sessionId = extractSessionId(session);
        sessions.put(sessionId, session);
    }
    
    public void sendProgressUpdate(String sessionId, ProgressUpdate update) {
        WebSocketSession wsSession = sessions.get(sessionId);
        if (wsSession != null && wsSession.isOpen()) {
            try {
                wsSession.sendMessage(new TextMessage(
                    objectMapper.writeValueAsString(update)
                ));
            } catch (Exception e) {
                log.error("Failed to send progress update", e);
            }
        }
    }
}
```

## 5. Frontend State Management

### Redux Store Structure
```typescript
// store/index.ts
export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    projects: projectSlice.reducer,
    translation: translationSlice.reducer,
    ui: uiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// store/translationSlice.ts
export const translationSlice = createSlice({
  name: 'translation',
  initialState: {
    currentSession: null,
    progress: 0,
    status: 'idle',
    result: null,
    errors: [],
    iterations: 0,
  },
  reducers: {
    startTranslation: (state, action) => {
      state.status = 'running';
      state.currentSession = action.payload.sessionId;
      state.progress = 0;
      state.errors = [];
    },
    updateProgress: (state, action) => {
      state.progress = action.payload.progress;
      state.iterations = action.payload.iterations;
    },
    translationComplete: (state, action) => {
      state.status = 'completed';
      state.result = action.payload.result;
      state.progress = 100;
    },
    translationFailed: (state, action) => {
      state.status = 'failed';
      state.errors = action.payload.errors;
    },
  },
});
```

## 6. React Components Architecture

### Code Editor Component
```typescript
// components/translation/CodeEditor.tsx
import { Editor } from '@monaco-editor/react';

interface CodeEditorProps {
  value: string;
  language: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  language,
  onChange,
  readOnly = false,
}) => {
  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      onChange(value);
    }
  };

  return (
    <Editor
      height="400px"
      language={language}
      value={value}
      onChange={handleEditorChange}
      options={{
        readOnly,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        fontSize: 14,
        lineNumbers: 'on',
        wordWrap: 'on',
      }}
      theme="vs-dark"
    />
  );
};
```

### Translation Panel Component
```typescript
// components/translation/TranslationPanel.tsx
export const TranslationPanel: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentSession, progress, status, result } = useAppSelector(
    (state) => state.translation
  );
  
  const [sourceCode, setSourceCode] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('java');
  const [targetLanguage, setTargetLanguage] = useState('python');

  const handleStartTranslation = async () => {
    const request: TranslationRequest = {
      sourceCode,
      sourceLanguage,
      targetLanguage,
    };
    
    dispatch(startTranslation(request));
    
    // Start WebSocket connection for real-time updates
    const ws = new WebSocket(`ws://localhost:8080/ws/progress/${currentSession}`);
    ws.onmessage = (event) => {
      const update = JSON.parse(event.data);
      dispatch(updateProgress(update));
    };
  };

  return (
    <div className="translation-panel">
      <div className="source-section">
        <LanguageSelector
          value={sourceLanguage}
          onChange={setSourceLanguage}
          label="Source Language"
        />
        <CodeEditor
          value={sourceCode}
          language={sourceLanguage}
          onChange={setSourceCode}
        />
      </div>
      
      <div className="controls">
        <LanguageSelector
          value={targetLanguage}
          onChange={setTargetLanguage}
          label="Target Language"
        />
        <Button
          onClick={handleStartTranslation}
          disabled={status === 'running'}
          variant="contained"
        >
          {status === 'running' ? 'Translating...' : 'Start Translation'}
        </Button>
      </div>
      
      <div className="target-section">
        <ProgressIndicator progress={progress} />
        <CodeEditor
          value={result?.translatedCode || ''}
          language={targetLanguage}
          readOnly
        />
      </div>
    </div>
  );
};
```

## 7. Monitoring and Alerting

Choose any non-Prometheus solution suitable for your environment (e.g., OpenTelemetry SDK exporting to an observability backend available on your HPC cluster). Keep metrics minimal if cluster policy restricts long-running agents.

## 8. Security Implementation

### JWT Authentication
```java
@Component
public class JwtTokenProvider {
    
    private final String secretKey = "mySecretKey";
    private final long validityInMilliseconds = 3600000; // 1 hour
    
    public String createToken(String username, List<String> roles) {
        Claims claims = Jwts.claims().setSubject(username);
        claims.put("roles", roles);
        
        Date now = new Date();
        Date validity = new Date(now.getTime() + validityInMilliseconds);
        
        return Jwts.builder()
                .setClaims(claims)
                .setIssuedAt(now)
                .setExpiration(validity)
                .signWith(SignatureAlgorithm.HS256, secretKey)
                .compact();
    }
    
    public boolean validateToken(String token) {
        try {
            Jwts.parser().setSigningKey(secretKey).parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
```

## 9. Database Schema

### Entity Definitions
```java
@Entity
@Table(name = "projects")
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    private String description;
    
    @Column(name = "source_language", nullable = false)
    private String sourceLanguage;
    
    @Column(name = "target_language", nullable = false)
    private String targetLanguage;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL)
    private List<TranslationSession> sessions;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}

@Entity
@Table(name = "translation_sessions")
public class TranslationSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "session_id", unique = true, nullable = false)
    private String sessionId;
    
    @Column(name = "source_code", columnDefinition = "TEXT")
    private String sourceCode;
    
    @Column(name = "translated_code", columnDefinition = "TEXT")
    private String translatedCode;
    
    @Enumerated(EnumType.STRING)
    private TranslationStatus status;
    
    @Column(name = "iteration_count")
    private Integer iterationCount;
    
    @Column(name = "error_messages", columnDefinition = "TEXT")
    private String errorMessages;
    
    @Column(name = "processing_time_ms")
    private Long processingTimeMs;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
}
```

## 10. Deployment Configuration

### Singularity/Apptainer Execution
Use Singularity/Apptainer to run containerized tools on the HPC cluster. Examples:

```bash
# Run backend as a native process (recommended on HPC login/compute nodes)
java -jar backend/target/app.jar

# Run compiler inside a container image
apptainer exec docker://openjdk:11-jdk javac -cp /tmp /tmp/Main.java

# Run Redis and Postgres if permitted by cluster policy; otherwise use managed services
apptainer exec docker://redis:7-alpine redis-server --port 6379
apptainer exec docker://postgres:15 postgres -D /var/lib/postgresql/data
```

This implementation provides a comprehensive foundation for building the code translation dashboard with all the required components, monitoring, and deployment configurations.

