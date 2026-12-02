# AWS deployment

This folder describes the AWS target for the Orbiquant website.

The recommended first AWS deployment is deliberately simple:

```text
Route 53 / DNS
     │
     ▼
AWS App Runner  ── one container ── frontend/dist + FastAPI /api
     │
     ▼
Amazon RDS for PostgreSQL
```

One container serves the website and the API from the same origin. This is the closest
match to the current live site and removes cross-origin API configuration. The container is
the existing `Dockerfile.render`, which already builds the React app and starts
`app.promo_entry:app`.

## Why App Runner first

- No load balancer, ECS cluster or task definitions to maintain.
- HTTPS and a managed URL are included.
- Custom domains and automatic deployments are supported.
- The same container runs locally with Docker.
- The frontend and API share an origin, so cookies work without CORS.

Move to ECS Fargate or EKS later only if you need features App Runner does not provide.

## Prerequisites

- An AWS account with billing enabled.
- AWS CLI v2 installed and configured (`aws configure`).
- Docker Desktop.
- Permission to create ECR, App Runner, RDS, IAM, VPC and Route 53 resources.
- Access to the DNS records for `orbiquant.in`.
- Production secrets from `docs/ENVIRONMENT.md`.

Verify the CLI:

```powershell
aws --version
aws sts get-caller-identity
```

## 1. Create the database

Use Amazon RDS for PostgreSQL.

Console steps:

1. Open **RDS → Create database → Standard create → PostgreSQL**.
2. Use a production-capable instance class (for example `db.t4g.small` to start).
3. Set the database name to `orbiquant`.
4. Create a master username and a strong password. Store them in AWS Secrets Manager.
5. Put the database in the same VPC you will use for App Runner.
6. Set **Public access** to **No**.
7. Create or choose a security group for the database.
8. Enable automated backups and deletion protection for production.

The application accepts a standard URL:

```text
postgresql://USER:PASSWORD@HOST:5432/orbiquant
```

It rewrites `postgres://` and `postgresql://` to the installed `psycopg` driver.

## 2. Create the App Runner VPC connector

App Runner must reach the private database.

1. Open **App Runner → Networking → VPC connectors → Create**.
2. Select the same VPC as RDS.
3. Select private subnets in at least two availability zones.
4. Attach a security group that allows outbound traffic.
5. After creation, add an inbound rule on the RDS security group:
   - Type: PostgreSQL
   - Port: 5432
   - Source: the App Runner connector security group

Do not make the database publicly accessible just to simplify this step.

## 3. Create the ECR repository

```powershell
$Region = "ap-south-1"
$Repository = "orbiquant"

aws ecr create-repository `
  --repository-name $Repository `
  --region $Region `
  --image-scanning-configuration scanOnPush=true
```

If the repository already exists, continue.

## 4. Build and push the image

From the repository root:

```powershell
./deploy/aws/deploy.ps1 -Region ap-south-1 -Repository orbiquant
```

The script:

1. Verifies the AWS identity.
2. Creates the ECR repository if needed.
3. Logs Docker in to ECR.
4. Builds `Dockerfile.render`.
5. Pushes a timestamped image tag.
6. Prints the image URI for App Runner.

Manual equivalent:

```powershell
$Account = (aws sts get-caller-identity --query Account --output text)
$Registry = "$Account.dkr.ecr.$Region.amazonaws.com"
$Image = "$Registry/$Repository`:latest"

aws ecr get-login-password --region $Region |
  docker login --username AWS --password-stdin $Registry

docker build -f Dockerfile.render -t $Image .
docker push $Image
```

The first build downloads Node and Python dependencies and can take several minutes.

## 5. Create the App Runner service

In the AWS console:

1. Open **App Runner → Create service**.
2. Source: **Container registry → Amazon ECR**.
3. Select the `orbiquant` repository and the image tag you pushed.
4. Deployment trigger: **Manual** for the first deployment.
5. Service settings:
   - Name: `orbiquant-web`
   - CPU: `1 vCPU`
   - Memory: `2 GB`
   - Port: `10000`
6. Environment variables: add the values from `docs/ENVIRONMENT.md`.
   At minimum:
   - `APP_ENV=production`
   - `PORT=10000`
   - `DATABASE_URL=...`
   - `JWT_SECRET=...`
   - `PUBLIC_BASE_URL=https://orbiquant.in`
   - `PROMO_ALLOWED_ORIGINS=https://orbiquant.in,https://www.orbiquant.in`
   - `ALLOWED_ORIGINS=https://orbiquant.in,https://www.orbiquant.in`
   - `RESEND_API_KEY=...`
   - `RESET_FROM_EMAIL=...`
   - `RAZORPAY_KEY_ID=...` (only if payments are enabled)
   - `RAZORPAY_KEY_SECRET=...`
   - `RAZORPAY_WEBHOOK_SECRET=...`
   - `BROKER_CREDENTIALS_ENCRYPTION_KEY=...`
7. Networking: select the VPC connector created in step 2.
8. Health check:
   - Protocol: HTTP
   - Path: `/api/health`
   - Interval: 10 seconds
   - Timeout: 5 seconds
   - Healthy threshold: 1
   - Unhealthy threshold: 5
9. Create the service and wait for **Running**.

Open the service URL and verify:

```text
https://<service-id>.<region>.awsapprunner.com/api/health
https://<service-id>.<region>.awsapprunner.com/
```

## 6. Put secrets in Secrets Manager

For production, do not keep secrets in the App Runner plain-text environment list.

1. Create a secret in **AWS Secrets Manager**.
2. Store a JSON object with the sensitive values:

```json
{
  "DATABASE_URL": "postgresql://...",
  "JWT_SECRET": "...",
  "RESEND_API_KEY": "...",
  "RAZORPAY_KEY_ID": "...",
  "RAZORPAY_KEY_SECRET": "...",
  "RAZORPAY_WEBHOOK_SECRET": "...",
  "BROKER_CREDENTIALS_ENCRYPTION_KEY": "..."
}
```

3. Grant the App Runner instance role `secretsmanager:GetSecretValue` for that secret.
4. Reference the secret from the App Runner service configuration.

If you use App Runner's console secret picker, add each key as a separate secret or use the
JSON secret with the appropriate runtime support. Keep the non-secret values in plain
environment variables.

## 7. Map orbiquant.in

1. Open the App Runner service → **Custom domains → Associate domain**.
2. Enter `orbiquant.in`.
3. Add the DNS records shown by App Runner to your DNS provider.
4. Wait for the certificate status to become **Valid**.
5. Repeat for `www.orbiquant.in` if required.

If DNS is hosted at Route 53, create the records in the same hosted zone. If the domain is
registered elsewhere, add the exact CNAME/A records from the App Runner console.

Do not change the production DNS until:

- `/api/health` returns `ok: true` on the App Runner URL.
- The homepage loads from the App Runner URL.
- Login and account pages work.
- The certificate is valid.

## 8. Update the frontend for AWS

The all-in-one container serves the SPA and API from the same origin. Set:

```dotenv
VITE_API_BASE_URL=
```

in `frontend/.env.production`, then rebuild the image. Empty means relative requests, which
now reach the same App Runner service.

If you later split the frontend to S3 + CloudFront, set `VITE_API_BASE_URL` to the API
origin instead.

## 9. Verify after deployment

```powershell
curl https://orbiquant.in/api/health
curl https://orbiquant.in/api/public/config
```

Then check:

- `/`, `/market-watch`, `/features`, `/brokers`, `/plans`, `/community`
- `/strategies`, `/replay`, `/login`, `/register`, `/forgot-password`, `/privacy`
- `/account`, `/performance`, `/markets` while signed in
- Mobile layout at 390 px
- No console errors and no secret in the browser bundle

## 10. Operations

- **Logs:** App Runner → Service → Logs (CloudWatch).
- **Metrics:** App Runner → Observability.
- **Database backups:** RDS automated backups and snapshots.
- **Rollback:** deploy the previous image tag.
- **Scaling:** increase App Runner min/max instances; scale RDS separately.
- **Cost:** App Runner charges for compute; RDS charges for the instance and storage.
- **Domain:** keep the Firebase project until the AWS domain is verified and stable.

## 11. Alternative: split frontend and backend

Use this only when you need a CDN-first frontend:

- Frontend: S3 private bucket + CloudFront + ACM certificate.
- Backend: App Runner or ECS Fargate.
- API base: absolute URL in `frontend/.env.production`.
- CORS: add the CloudFront domain to `PROMO_ALLOWED_ORIGINS` and `ALLOWED_ORIGINS`.

The single-container option is simpler and is the recommended first AWS deployment.
