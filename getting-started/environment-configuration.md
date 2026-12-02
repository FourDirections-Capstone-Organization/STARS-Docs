# Environment Configuration

All sensitive credentials, connection strings, and service endpoints are externalized from source control and bound at runtime via environment variables. Use `.env.example` in the repository root as the baseline template.

---

## Environment Variables Reference

### Authentication & JWT

| Variable | Description | Example / Notes |
| :--- | :--- | :--- |
| `JWT_KEY` | Primary symmetric signing key for JWT generation. | Minimum 32 characters (`>= 256 bits`). |
| `JwtSettings__SecretKey` | Secondary ASP.NET Core configuration binding for JWT signing. | Must match `JWT_KEY`. |
| `JwtSettings__Issuer` | Token issuer claim (`iss`). | `STARS.API` |
| `JwtSettings__Audience` | Token audience claim (`aud`). | `STARS.Client` |

### Database Connections

| Variable | Description | Example / Notes |
| :--- | :--- | :--- |
| `ConnectionStrings__DefaultConnection` | Npgsql connection string for PostgreSQL 16. | `Host=localhost;Port=5432;Database=stars_backend_db;Username=postgres;Password=postgres` |
| `Neo4jSettings__Uri` | Optional graph database Bolt URI. | `bolt://localhost:7687` |
| `Neo4jSettings__User` | Graph database username. | `neo4j` |
| `Neo4jSettings__Password` | Graph database password. | Store in secret manager for production. |

### SMTP Email Delivery

| Variable | Description | Example / Notes |
| :--- | :--- | :--- |
| `SmtpSettings__Host` | Outbound SMTP server hostname. | `smtp.gmail.com` |
| `SmtpSettings__Port` | SMTP submission port. | `587` (STARTTLS) |
| `SmtpSettings__Username` | SMTP authentication username. | Service email address |
| `SmtpSettings__Password` | SMTP application password. | Stored externally |
| `SmtpSettings__FromEmail` | Sender address for verification and notification emails. | `noreply@stars.com` |
| `SmtpSettings__FromName` | Sender display name. | `STARS System` |

### Application URLs

| Variable | Description | Example / Notes |
| :--- | :--- | :--- |
| `AppSettings__FrontendUrl` | Base URL of the React frontend used for email verification links and redirects. | `https://localhost:5173` |
| `VITE_API_URL` | Base API URL injected into the Vite frontend bundle at build time. | `https://localhost:5100` |
| `ASPNETCORE_ENVIRONMENT` | Runtime hosting environment (`Development` or `Production`). | Controls exception detail masking and HSTS. |

---

## Sample `.env` File

{% code title=".env.example" %}
```dotenv
# Backend JWT Configuration
JWT_KEY=YOUR_JWT_SECRET_KEY_MINIMUM_32_CHARACTERS_LONG
JwtSettings__SecretKey=YOUR_JWT_SECRET_KEY_MINIMUM_32_CHARACTERS_LONG
JwtSettings__Issuer=STARS.API
JwtSettings__Audience=STARS.Client

# SMTP Email Configuration
SmtpSettings__Host=smtp.gmail.com
SmtpSettings__Port=587
SmtpSettings__Username=YOUR_SMTP_EMAIL_ADDRESS
SmtpSettings__Password=YOUR_SMTP_APP_PASSWORD
SmtpSettings__FromEmail=noreply@stars.com
SmtpSettings__FromName=STARS System

# Database Connection String
ConnectionStrings__DefaultConnection=Host=localhost;Port=5432;Database=stars_backend_db;Username=postgres;Password=postgres

# Application URLs
AppSettings__FrontendUrl=https://localhost:5173
VITE_API_URL=https://localhost:5100
```
{% endcode %}

{% hint style="warning" %}
Do not commit `.env` files containing live credentials to version control. In Azure App Service, configure these keys under **Settings → Environment variables**.
{% endhint %}
