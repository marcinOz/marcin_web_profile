#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="gen-lang-client-0214569817"
SERVICE_NAME="my-google-ai-studio-applet"
REGION="us-west1"
IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/cloud-run-source-deploy/personal-page-next:latest"

cd "$(dirname "$0")"
gcloud builds submit --tag="${IMAGE}" --project="${PROJECT_ID}"
gcloud run services update "${SERVICE_NAME}" \
  --project="${PROJECT_ID}" \
  --region="${REGION}" \
  --container=app-container \
  --image="${IMAGE}"
