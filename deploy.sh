#!/usr/bin/env bash
# Optional Google Cloud Run deployment helper for self-hosted operators.
# Requires setting GCP_PROJECT explicitly in your environment or .env file.
set -euo pipefail

cd "$(dirname "$0")"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

: "${GCP_PROJECT:?ERROR: Set GCP_PROJECT to your own Google Cloud project ID before deploying.}"
SERVICE_NAME="${CLOUD_RUN_SERVICE:-whattio-ai-vision}"
REGION="${GCP_REGION:-europe-west1}"

echo "Deploying ${SERVICE_NAME} to Google Cloud Run (project=${GCP_PROJECT}, region=${REGION})..."

ENV_VARS="NODE_ENV=production"
if [ -n "${DATABASE_URL:-}" ]; then
  ENV_VARS="${ENV_VARS},DATABASE_URL=${DATABASE_URL}"
fi
if [ -n "${GEMINI_API_KEY:-}" ]; then
  ENV_VARS="${ENV_VARS},GEMINI_API_KEY=${GEMINI_API_KEY}"
fi
if [ -n "${ENABLE_WHATTIO_CORE_PROXY:-}" ]; then
  ENV_VARS="${ENV_VARS},ENABLE_WHATTIO_CORE_PROXY=${ENABLE_WHATTIO_CORE_PROXY}"
fi

gcloud run deploy "${SERVICE_NAME}" \
  --source . \
  --region "${REGION}" \
  --project "${GCP_PROJECT}" \
  --allow-unauthenticated \
  --set-env-vars="${ENV_VARS}"

echo "Deployment complete for ${SERVICE_NAME}."
