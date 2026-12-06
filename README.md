
# PolyglotMesh
### GraalVM Multi-Language Runtime Sandbox

PolyglotMesh is a multi-language code execution platform built using GraalVM Polyglot, Spring Boot, React, and MySQL.

It provides a platform to execute JavaScript and Python code inside restricted GraalVM contexts, manage saved scripts, and protect execution against unauthorized host access and excessive resource consumption.

## Features

- JavaScript execution using GraalJS
- Python execution using GraalPy
- Restricted GraalVM execution contexts
- Host access and host class lookup restrictions
- File and IO access restrictions
- Native access disabled
- Guest thread creation disabled
- Statement-based resource limits
- Execution timeout protection
- JavaScript console output capture
- Controlled error handling
- Script CRUD operations
- MySQL-based script persistence
- Saved script execution
- Java-to-Python HashMap data exchange
- REST API integration
- React-based interactive dashboard
- Automated JUnit testing

## Technology Stack

| Technology | Purpose |
|---|---|
| Java 25 | Backend development |
| Spring Boot 3.5.16 | Backend framework |
| Spring WebFlux | REST API and CORS configuration |
| Spring Data JPA | Database operations |
| MySQL | Script persistence |
| GraalVM Polyglot | Multi-language execution |
| GraalJS | JavaScript runtime |
| GraalPy | Python runtime |
| React | Frontend |
| Vite | Frontend build tool |
| Axios | API communication |
| Maven | Backend build management |
| JUnit 5 | Automated testing |
| Git and GitHub | Version control |

## Project Structure

```text
PolyglotMesh/
│
├── src/
│   ├── main/
│   │   ├── java/com/PolyglotMesh/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── repository/
│   │   │   └── service/
│   │   │
│   │   └── resources/
│   │
│   └── test/
│       └── java/com/PolyglotMesh/service/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.js
│
├── pom.xml
└── README.md
```

## Sandbox Security

PolyglotMesh executes guest code inside restricted GraalVM contexts.

The execution environment uses the following restrictions:

### Host Access

```java
.allowHostAccess(HostAccess.NONE)
```

Prevents guest programs from directly accessing Java host objects.

### Host Class Lookup

```java
.allowHostClassLookup(className -> false)
```

Prevents guest programs from loading Java host classes.

### File and IO Access

```java
.allowIO(false)
```

Disables guest access to host filesystem and IO resources.

### Native Access

```java
.allowNativeAccess(false)
```

Disables native access.

### Guest Thread Creation

```java
.allowCreateThread(false)
```

Prevents guest programs from creating additional threads.

These restrictions implement a least-privilege approach to guest code execution.

## Resource Protection

### Statement Limit

The execution context uses GraalVM ResourceLimits.

Configured limit:

```text
1,000,000 statements
```

Excessive statement execution is stopped by the resource limit.

### Execution Timeout

The execution services apply a maximum execution time of approximately:

```text
5 seconds
```

Java ExecutorService and Future are used to manage execution timeouts.

## Script Persistence

Scripts are stored in MySQL through Spring Data JPA.

Each script contains:

- id
- name
- language
- code
- createdAt
- updatedAt

Supported script languages:

- JavaScript
- Python

Saved scripts can be created, viewed, updated, deleted, and executed.

## REST API Endpoints

### Script Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/scripts` | Create a script |
| GET | `/api/scripts` | Get all scripts |
| GET | `/api/scripts/{id}` | Get script by ID |
| PUT | `/api/scripts/{id}` | Update a script |
| DELETE | `/api/scripts/{id}` | Delete a script |
| POST | `/api/scripts/{id}/execute` | Execute a saved script |

### Code Execution

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/execute/javascript` | Execute JavaScript |
| POST | `/api/execute/python` | Execute Python |
| POST | `/api/data-exchange` | Java-to-Python data exchange |

### JavaScript Example

Request:

```http
POST /api/execute/javascript
Content-Type: text/plain
```

Body:

```javascript
console.log("Hello PolyglotMesh!");
10 + 20
```

### Python Example

Request:

```http
POST /api/execute/python
Content-Type: text/plain
```

Body:

```python
print("Hello PolyglotMesh!")
print(10 + 20)
```

### Java-to-Python Data Exchange

Endpoint:

```http
POST /api/data-exchange
```

Example response:

```json
{
  "score": 90,
  "name": "Ummera"
}
```

## Frontend

The React dashboard provides:

- Overview dashboard
- JavaScript and Python playground
- Code editor and execution result panels
- Saved script management
- Script loading and execution
- Script update and deletion
- Sandbox information

The frontend communicates with the Spring Boot backend using Axios.

## Installation and Setup

### Prerequisites

- JDK 25
- Maven
- MySQL
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Ummerasultana/PolyglotMesh.git

cd PolyglotMesh
```

### 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE polyglotmesh;
```

Configure your database credentials in:

```text
src/main/resources/application.properties
```

Example:

```properties
spring.application.name=PolyglotMesh

spring.datasource.url=jdbc:mysql://localhost:3306/polyglotmesh
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

server.port=8081
```

Replace `YOUR_MYSQL_PASSWORD` with your local MySQL password.

### 3. Run the Backend

From the project root:

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8081
```

### 4. Run the Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Testing

Automated backend tests are written using JUnit 5.

The JavaScript execution tests cover:

- Normal JavaScript execution
- Host access restrictions
- File access restrictions
- Invalid JavaScript syntax
- Runtime errors
- Infinite-loop/resource-limit protection

Python execution tests cover:

- Normal Python execution
- Python execution behavior
- Error handling
- Security and resource restrictions

### Run Tests

```bash
mvn test
```

### Build Backend

```bash
mvn package
```

### Build Frontend

```bash
cd frontend

npm run build
```

Latest verification:

- Backend JUnit tests: 12 passed, 0 failed
- Backend Maven package: BUILD SUCCESS
- Frontend Vite production build: Successful

## Execution Flow

```text
User
  |
  v
React Frontend
  |
  v
Spring Boot REST API
  |
  v
Execution Controller
  |
  v
Execution Service
  |
  v
Restricted GraalVM Context
  |
  +-- Host Access Restrictions
  +-- IO Restrictions
  +-- Native Access Restrictions
  +-- Thread Restrictions
  +-- Resource Limits
  |
  v
Execute Guest Code
  |
  v
Return Execution Result
```

## Persistence Flow

```text
React Frontend
  |
  v
Script REST API
  |
  v
ScriptController
  |
  v
ScriptService
  |
  v
ScriptRepository
  |
  v
MySQL Database
```

## Security Approach

PolyglotMesh follows a least-privilege sandboxing approach.

The sandbox focuses on:

- Restricted Java host access
- Host class lookup restrictions
- File and IO restrictions
- Native access restrictions
- Guest thread restrictions
- Statement execution limits
- Execution timeout protection
- Controlled exception handling

**Note:** These restrictions provide runtime-level controls. They should not be considered a replacement for operating-system or container-level isolation when executing untrusted code in a production environment.

## Current Implementation Status

| Component | Status |
|---|---|
| Spring Boot backend | Completed |
| React frontend | Completed |
| MySQL persistence | Completed |
| Script CRUD APIs | Completed |
| JavaScript execution | Completed |
| Python execution | Completed |
| GraalVM integration | Completed |
| Sandbox security restrictions | Implemented and tested |
| Execution timeout | Implemented |
| Statement limits | Implemented |
| Java-to-Python data exchange | Tested |
| Automated JUnit tests | 12 passed |
| Backend Maven build | Successful |
| Frontend production build | Successful |
| Manual QA | Completed for tested scenarios |

## Project Contribution

My contribution to PolyglotMesh focuses on:

- Sandbox security implementation
- Restricted GraalVM execution contexts
- Host access and IO restrictions
- Resource and execution safeguards
- MySQL script persistence
- Script CRUD APIs
- JavaScript and Python execution testing
- Automated JUnit testing
- Manual quality assurance
- Backend and frontend build verification

## Future Enhancements

- Additional language runtimes
- Stronger process-level isolation
- Memory usage monitoring and limits
- Authentication and authorization
- Execution history
- Improved API response models
- Container-based execution isolation
- Extended automated security testing
- Deployment support

## License

This project was developed as an academic and internship team project for educational and experimental purposes.
