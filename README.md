# Static Ad Generator — Wellness Brand Creative Suite

A full-stack web application for rapidly generating brand-aligned static banner ads for an essential oils / wellness e-commerce brand.

## System Architecture

```
User Inputs → Fill Master Prompt → Claude (refine) → Canva API (generate) → Return Image
                                        ↓
                              Step-by-step UI Wizard (7 Steps)
                                        ↓
                              Creative Management Dashboard
```

## Tech Stack

### Backend
- **FastAPI** — async Python API server
- **SQLAlchemy 2.0** — async ORM with SQLite (swappable to Postgres)
- **Anthropic SDK** — Claude integration for prompt refinement
- **httpx + tenacity** — async Canva API calls with retry logic
- **Pydantic v2** — request/response validation

### Frontend
- **React 18 + TypeScript** — component-based UI
- **Vite** — build tool
- **Tailwind CSS** — brand-aligned styling (sage, cream, gold palette)
- **TanStack Query** — server state management
- **Zustand** — wizard step state
- **React Router** — multi-page routing

## Folder Structure

```
static-ad-test/
├── backend/
│   ├── app/
│   │   ├── api/routes/     # images, templates, creatives, tags, admin
│   │   ├── core/           # config, database
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # prompt_service, canva_service
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── steps/      # 7-step wizard components
│   │   │   ├── dashboard/  # Creative management
│   │   │   ├── admin/      # Prompt config editor
│   │   │   └── ui/         # Shared UI components
│   │   ├── store/          # Zustand wizard state
│   │   ├── lib/            # API client
│   │   └── types/          # TypeScript types
│   └── Dockerfile
└── docker-compose.yml
```

## Data Schema

| Table | Purpose |
|-------|---------|
| `templates` | Locked ad layout templates (imported or seeded) |
| `generated_images` | Images from the Claude → Canva pipeline |
| `prompt_configs` | Admin-editable master prompt templates |
| `creatives` | Assembled ads (image + template + content + style) |
| `tags` | Named labels with colors |
| `creative_tags` | Many-to-many junction |
| `variations` | Alternate template renderings of a creative |

## API Endpoints

```
POST   /api/v1/images/generate              # Full pipeline: inputs → Claude → Canva
GET    /api/v1/images/{id}

GET    /api/v1/templates                    # List (with auto-seed)
POST   /api/v1/templates

GET    /api/v1/creatives                    # Filter by tag/untagged/favorite
POST   /api/v1/creatives
PATCH  /api/v1/creatives/{id}
DELETE /api/v1/creatives/{id}
POST   /api/v1/creatives/bulk-delete        # By IDs, tag, or untagged_only
POST   /api/v1/creatives/{id}/tags/{tag_id}
DELETE /api/v1/creatives/{id}/tags/{tag_id}
POST   /api/v1/creatives/{id}/export/image
POST   /api/v1/creatives/{id}/export/pdf
GET    /api/v1/creatives/{id}/variations

GET    /api/v1/tags
POST   /api/v1/tags
DELETE /api/v1/tags/{id}

GET    /api/v1/admin/prompt-configs
POST   /api/v1/admin/prompt-configs
PATCH  /api/v1/admin/prompt-configs/{id}
POST   /api/v1/admin/templates/ingest       # External system ingestion
```

## User Flow (7 Steps)

1. **Image Generation** — Structured inputs → Master Prompt → Claude → Canva → Image
2. **Template Selection** — Choose locked layout (auto-seeded with 6 defaults)
3. **Content Input** — Headline (50 chars), Body (150 chars), Discount (≤50%), CTA, footer
4. **Styling** — 5 brand palettes + custom, 3 font presets
5. **Preview** — Full banner render
6. **Variations** — Cross-template rendering preview
7. **Export** — Save, Download PNG, Download PDF

## Quick Start

### Development (local)

```bash
# Backend
cd backend
pip install -r requirements.txt
cp .env.example .env   # add your API keys
uvicorn app.main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Docker
```bash
cp backend/.env.example backend/.env
# Edit .env with your API keys
docker-compose up --build
# → http://localhost:5173
```

## API Keys Required

| Key | Purpose | Demo Mode |
|-----|---------|-----------|
| `ANTHROPIC_API_KEY` | Claude prompt refinement | Returns canned prompt |
| `CANVA_API_TOKEN` | Image generation | Returns placeholder image |

Both APIs have graceful fallbacks — the app is fully functional in demo mode without keys.

## Creative Management

The dashboard provides:
- Filter by tag, untagged, or favorites
- Bulk delete by selection, tag, or "delete all untagged"
- Tag creation with color picker
- One-click tagging on each card
- Favorite marking

## Admin Features

- Edit master prompt template live (versioned)
- Create multiple prompt configurations
- JSON-based template ingestion from external systems
