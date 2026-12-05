# Chicago 311 Service Insights

A React dashboard showing the top Chicago 311 service request types, with volume, open backlog and resolution rates.

## How it works

1. A scheduled AWS Lambda function runs once a day (around 1 AM Central) and pulls the top 9 request types from the City of Chicago 311 dataset.
2. The Lambda stores the results in a DynamoDB table.
3. The dashboard calls an API Gateway endpoint that reads the stored results from DynamoDB.

Users read the cached snapshot instead of triggering a query against the city's data portal. This keeps load on the public API low and makes responses fast. The data refreshes once a day, so it is a daily snapshot, not live.

## Features

- KPI cards: tracked requests, open backlog and resolution rate
- Filter by request type and sort by volume or percent unresolved
- Resolved vs. open progress bars for each category
- Fallback to sample data if the API is unavailable, with a "Demo Data Mode" badge

## Tech stack

- Frontend: React and Vite
- Backend: AWS Lambda, DynamoDB and API Gateway
- Data: City of Chicago Data Portal, 311 Service Requests

## Run locally

1. Install dependencies:
   `npm install`
2. Start the dev server:
   `npm run dev`

No backend is needed. By default the app runs in **demo mode** with sample data and shows a "Demo Data Mode" badge.

### Connecting your own API (optional)

The live version reads from a private AWS backend (Lambda, DynamoDB and API Gateway) that is not part of this repo. To use live data, deploy an endpoint that returns a JSON array in this shape:

```json
[
  {
    "sr_type": "Graffiti Removal Request",
    "total_requests": 2106,
    "open_requests": 139,
    "updated_at": "2026-12-05T06:52:30.705612+00:00"
  }
]
```

| Field | Description |
|---|---|
| `sr_type` | 311 service request type |
| `total_requests` | Total requests counted for that type |
| `open_requests` | Requests still open |
| `updated_at` | ISO 8601 timestamp of the last refresh |

Then copy `.env.example` to `.env`, set `VITE_API_URL` to your endpoint, and restart the dev server.

## Planned (not yet built)

- Map overlays by community area
- Comparison with other city datasets
