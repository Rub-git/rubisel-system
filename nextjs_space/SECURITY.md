# HIPAA Security & Deployment Guide

## Overview

This document outlines the security architecture, HIPAA compliance measures, and deployment guidelines for The Lamb Centro Naturista Clinical Records System.

---

## 1. Security Architecture

### 1.1 Authentication & Authorization

#### Role-Based Access Control (RBAC)

The system implements a hierarchical role system:

| Role | Description | Permissions |
|------|-------------|-------------|
| **SUPER_ADMIN** | System-wide administrator | All permissions (future multi-tenant) |
| **ADMIN** | Organization administrator | Full access + user management + audit logs |
| **DOCTOR** | Clinical practitioner | Full patient access (no delete), view audit logs |
| **ASSISTANT** | Clinical assistant | Read-only + create progress notes |

#### Session Management
- JWT-based sessions with 8-hour expiration (HIPAA compliant)
- Account lockout after 5 failed login attempts (30-minute lock)
- Automatic session timeout tracking

### 1.2 Audit Logging

All PHI access is logged with:
- Timestamp (UTC)
- User ID and email
- Patient ID (when applicable)
- Action type (CREATE, READ, UPDATE, DELETE, LOGIN, LOGOUT, EXPORT, PRINT, DOWNLOAD)
- Module (patient, consent, clinical_history, etc.)
- IP address
- User agent
- Previous/new values (for updates)

**Retention:** Audit logs should be retained for minimum 6 years per HIPAA requirements.

### 1.3 Encryption

#### Data at Rest
- **PHI Fields:** Encrypted using AES-256-GCM
- **Encrypted fields:** firstName, lastName, email, phone, address, SSN, emergencyPhone, clinical notes
- **Key management:** Environment variable + recommended AWS KMS integration

#### Data in Transit
- HTTPS/TLS 1.3 required in production
- Secure cookies with HttpOnly and SameSite flags

---

## 2. Environment Configuration

### 2.1 Required Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

# NextAuth
NEXTAUTH_SECRET="<generate with: openssl rand -base64 32>"
NEXTAUTH_URL="https://your-domain.com"

# PHI Encryption (minimum 32 characters)
PHI_ENCRYPTION_KEY="<generate with: openssl rand -base64 32>"

# AWS S3 (for document storage)
AWS_BUCKET_NAME="your-bucket-name"
AWS_FOLDER_PREFIX="clinical-records/"
AWS_REGION="us-west-2"
```

### 2.2 Security-Critical Settings

```bash
# Optional: AWS KMS for key management (recommended for production)
AWS_KMS_KEY_ID="arn:aws:kms:region:account:key/key-id"

# Session timeout (default: 8 hours)
SESSION_MAX_AGE=28800

# Account lockout settings
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION_MINUTES=30
```

---

## 3. AWS S3 Configuration

### 3.1 Bucket Policy (Private by Default)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyPublicAccess",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/*",
      "Condition": {
        "Bool": {
          "aws:SecureTransport": "false"
        }
      }
    }
  ]
}
```

### 3.2 Server-Side Encryption

Enable SSE-S3 or SSE-KMS on the bucket:

```bash
aws s3api put-bucket-encryption \
  --bucket your-bucket-name \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "aws:kms",
        "KMSMasterKeyID": "arn:aws:kms:region:account:key/key-id"
      }
    }]
  }'
```

### 3.3 Presigned URLs

- All document access uses presigned URLs (1-hour expiration)
- No public URLs for PHI documents
- URLs are generated server-side only after permission check

---

## 4. Database Security

### 4.1 PostgreSQL Configuration

```sql
-- Enable SSL connections
ssl = on
ssl_cert_file = '/path/to/server.crt'
ssl_key_file = '/path/to/server.key'

-- Require SSL for all connections
ALTER SYSTEM SET ssl = 'on';
```

### 4.2 Connection Security

- Always use `sslmode=require` or `sslmode=verify-full` in connection strings
- Use database-level encryption (RDS Encryption, etc.)
- Regular security patches and updates

---

## 5. Backup Strategy

### 5.1 Automated Backups

```bash
# Daily backup script (cron job)
#!/bin/bash
DATE=$(date +%Y%m%d)
BACKUP_DIR="/backups"

# Database backup
pg_dump $DATABASE_URL | gzip > "$BACKUP_DIR/db-$DATE.sql.gz"

# Encrypt backup
gpg --cipher-algo AES256 --symmetric --output "$BACKUP_DIR/db-$DATE.sql.gz.gpg" "$BACKUP_DIR/db-$DATE.sql.gz"
rm "$BACKUP_DIR/db-$DATE.sql.gz"

# Upload to secure backup location
aws s3 cp "$BACKUP_DIR/db-$DATE.sql.gz.gpg" "s3://backup-bucket/clinical-records/"

# Retain 90 days of backups
find "$BACKUP_DIR" -name "*.gpg" -mtime +90 -delete
```

### 5.2 Backup Verification

Monthly restore testing procedure:
1. Restore backup to test environment
2. Verify data integrity
3. Document results
4. Retain verification records

---

## 6. Consent Legal Defensibility

### 6.1 Captured Information

Each signed consent includes:
- Consent template version
- Full consent text at time of signing
- Patient name and signature data
- Timestamp (ISO 8601)
- IP address
- User agent
- SHA-256 hash of document + signature + timestamp
- Generated PDF stored in S3

### 6.2 PDF Generation

Consent PDFs are generated automatically upon signing and include:
- Organization header
- Full consent text
- Signature
- Date and time
- Document hash for verification

---

## 7. Multi-Tenant Architecture (Future)

The system is designed for multi-tenant expansion:

- `Organization` model with unique slug
- All patient data linked to organization
- User-organization relationship
- Audit logs scoped by organization
- Consent templates per organization

**To enable multi-tenant:**
1. Update middleware to validate organization access
2. Add organization selection to API queries
3. Implement organization-level admin panel

---

## 8. Compliance Checklist

### HIPAA Technical Safeguards

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Access Control | ✅ | RBAC with 4 roles |
| Audit Controls | ✅ | Comprehensive audit logging |
| Integrity Controls | ✅ | Document hashing, checksums |
| Transmission Security | ✅ | TLS, presigned URLs |
| Encryption | ✅ | AES-256-GCM for PHI fields |
| Automatic Logoff | ✅ | 8-hour session timeout |
| Unique User ID | ✅ | Email-based authentication |
| Emergency Access | ⚠️ | SUPER_ADMIN role (configure carefully) |

### Administrative Requirements (Manual)

- [ ] Signed BAA with hosting provider
- [ ] Signed BAA with AWS
- [ ] Security Risk Assessment (annual)
- [ ] Workforce Training Documentation
- [ ] Incident Response Plan
- [ ] Data Retention Policy

---

## 9. Deployment Checklist

### Pre-Deployment

- [ ] Generate strong NEXTAUTH_SECRET
- [ ] Generate strong PHI_ENCRYPTION_KEY
- [ ] Configure S3 bucket with encryption
- [ ] Set up SSL certificate
- [ ] Configure database with SSL
- [ ] Run database migrations
- [ ] Seed initial admin user

### Post-Deployment

- [ ] Verify HTTPS is working
- [ ] Test login/logout functionality
- [ ] Test audit log generation
- [ ] Verify document upload/download
- [ ] Test account lockout
- [ ] Configure backup schedule
- [ ] Set up monitoring/alerting

---

## 10. Incident Response

### Data Breach Procedure

1. **Contain:** Revoke compromised credentials immediately
2. **Assess:** Review audit logs to determine scope
3. **Notify:** 
   - HHS within 60 days if >500 individuals affected
   - Affected individuals without unreasonable delay
   - Media if >500 individuals in a state
4. **Document:** Maintain breach log for 6 years
5. **Remediate:** Address root cause and update security measures

### Audit Log Review

```sql
-- Check for unusual access patterns
SELECT 
  "userId",
  COUNT(*) as access_count,
  COUNT(DISTINCT "patientId") as patients_accessed
FROM "AuditLog"
WHERE "timestamp" > NOW() - INTERVAL '24 hours'
GROUP BY "userId"
ORDER BY access_count DESC;

-- Check failed login attempts
SELECT 
  "ipAddress",
  COUNT(*) as failed_attempts
FROM "AuditLog"
WHERE action = 'LOGIN_FAILED'
  AND "timestamp" > NOW() - INTERVAL '1 hour'
GROUP BY "ipAddress"
HAVING COUNT(*) > 3;
```

---

## 11. Contact Information

**Privacy Officer:** Dr. Rubisel Ramirez NMD  
**Phone:** (909) 709-1281  
**Website:** thelambcentronaturista.com

---

*Document Version: 1.0*  
*Last Updated: February 2026*
