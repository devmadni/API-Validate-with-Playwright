# Cloud Deployment Plan: Google Cloud Run

This is a plan. The application has **not** been deployed to the cloud, because deployment
needs a Google Cloud project with billing enabled, and paid services need instructor approval.

## Why Cloud Run

- Runs a Docker container directly, so our `Dockerfile` is used unchanged.
- No servers to manage, and HTTPS with a public URL is included.
- Can scale down to zero, and has a free tier (check current limits before deploying).

## Steps

Install the Google Cloud CLI, then run these in the project folder. Replace `PROJECT_ID`.

1. Sign in and choose the project:

```powershell
gcloud auth login
```

```powershell
gcloud config set project PROJECT_ID
```

2. Enable the services:

```powershell
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

3. Build the image from the `Dockerfile` and deploy it:

```powershell
gcloud run deploy employee-management --source . --region asia-south1 --port 3000 --allow-unauthenticated --max-instances 1
```

4. Open the URL that the command prints, and check `/api/health`.

5. Remove the service after the demonstration:

```powershell
gcloud run services delete employee-management --region asia-south1
```

Cloud Build also stores the built image in Artifact Registry. Delete it there too to avoid storage charges.

## Things to know

- **Data is held in memory.** It is lost when the service restarts or scales to zero, and each
  instance has its own copy. That is why the command uses `--max-instances 1`. A real system
  would use a database such as Cloud SQL or Firestore.
- **There is no login.** `--allow-unauthenticated` lets anyone with the URL change data, so use
  only sample data.
- **Continuous deployment (future step):** a GitHub Actions job after the `docker` job could run
  `google-github-actions/auth` and `deploy-cloudrun` on pushes to `main`.
