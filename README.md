# Chicago 311 Service Insights

A React dashboard that shows Chicago 311 service request volume and resolution rates by request type.

## Features

- KPI summary cards: tracked requests, open backlog and resolution rate
- Filter by request type and sort by volume or percent unresolved
- Per-category progress bars showing resolved vs. open requests
- Automatic fallback to sample data if the API is unavailable

## Tech stack

- React and Vite
- AWS API Gateway and Lambda
- City of Chicago Data Portal (311 Service Requests)

## Run locally

1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env` and set your API URL:
   `VITE_API_URL=https://your-api-gateway-url-here`
3. Start the dev server:
   `npm run dev`

If `VITE_API_URL` is missing or the request fails, the app shows sample data and a "Demo Data Mode" badge.

## Planned (not yet built)

- Map overlays by community area (choropleth and heatmap)
- Compare 311 requests with other
