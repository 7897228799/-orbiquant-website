# AWS Migration Plan

Proposed architecture:

- S3 and CloudFront: React frontend
- ECS or EC2: FastAPI backend
- RDS PostgreSQL: Persistent database
- Secrets Manager: Private credentials
- Route 53: DNS
- CloudWatch: Monitoring

Before deployment:

- Validate production Docker build.
- Verify API startup and health checks.
- Configure CORS and HTTPS.
- Test database migrations.
- Configure backups and recovery.
- Verify broker and payment integration.
- Review applicable compliance requirements.

Existing Dockerfile.render is retained.

AWS deployment has not been performed.
