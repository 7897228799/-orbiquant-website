# Builds the all-in-one Orbiquant image and pushes it to Amazon ECR.
#
# Usage (from the repository root):
#   ./deploy/aws/deploy.ps1 -Region ap-south-1 -Repository orbiquant
#
# Prerequisites:
#   - AWS CLI v2 configured with credentials that can use ECR
#   - Docker Desktop running
#
# The image is built from Dockerfile.render, which compiles the React app and
# packages it together with the FastAPI backend (app.promo_entry:app).

[CmdletBinding()]
param(
    [string]$Region = "ap-south-1",
    [string]$Repository = "orbiquant",
    [string]$Dockerfile = "Dockerfile.render",
    [switch]$NoLatest
)

$ErrorActionPreference = "Stop"

function Write-Step([string]$Message) {
    Write-Host ""
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Assert-Command([string]$Name, [string]$Hint) {
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "$Name was not found on PATH. $Hint"
    }
}

Assert-Command "aws" "Install the AWS CLI v2 and run 'aws configure'."
Assert-Command "docker" "Start Docker Desktop and try again."

$RepoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
if (-not (Test-Path (Join-Path $RepoRoot $Dockerfile))) {
    throw "Could not find $Dockerfile in $RepoRoot. Run this script from the repository root."
}

Write-Step "Checking AWS identity"
$IdentityJson = aws sts get-caller-identity --output json
if ($LASTEXITCODE -ne 0) { throw "AWS credentials are not configured. Run 'aws configure'." }
$Identity = $IdentityJson | ConvertFrom-Json
$Account = $Identity.Account
Write-Host "Account: $Account  ARN: $($Identity.Arn)"

Write-Step "Ensuring ECR repository '$Repository' exists in $Region"
aws ecr describe-repositories --repository-names $Repository --region $Region *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Repository not found, creating it."
    aws ecr create-repository `
        --repository-name $Repository `
        --region $Region `
        --image-scanning-configuration scanOnPush=true | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Failed to create ECR repository." }
} else {
    Write-Host "Repository already exists."
}

$Registry = "$Account.dkr.ecr.$Region.amazonaws.com"
$ImageBase = "$Registry/$Repository"
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$TaggedImage = "$ImageBase`:$Timestamp"
$LatestImage = "$ImageBase`:latest"

Write-Step "Logging Docker in to ECR"
aws ecr get-login-password --region $Region |
    docker login --username AWS --password-stdin $Registry
if ($LASTEXITCODE -ne 0) { throw "Docker login to ECR failed." }

Write-Step "Building $Dockerfile"
docker build -f $Dockerfile -t $TaggedImage $RepoRoot
if ($LASTEXITCODE -ne 0) { throw "Docker build failed." }

if (-not $NoLatest) {
    docker tag $TaggedImage $LatestImage
    if ($LASTEXITCODE -ne 0) { throw "Docker tag failed." }
}

Write-Step "Pushing image"
docker push $TaggedImage
if ($LASTEXITCODE -ne 0) { throw "Docker push failed." }

if (-not $NoLatest) {
    docker push $LatestImage
    if ($LASTEXITCODE -ne 0) { throw "Docker push of :latest failed." }
}

Write-Step "Done"
Write-Host "Image: $TaggedImage"
if (-not $NoLatest) { Write-Host "Latest: $LatestImage" }
Write-Host ""
Write-Host "Next: point AWS App Runner at this image tag."
Write-Host "See deploy/aws/README.md, section 5."
