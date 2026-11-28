# HueDock 🎨

A full-stack color palette generator for creating, customizing, and saving color combinations.

HueDock combines color harmony algorithms with an interactive interface and persistent storage, allowing users to experiment with colors and manage their favorite palettes.

## Features

- **Seven generation modes:** Random, Complementary, Analogous, Triadic, Monochromatic, Split Complementary, and Tetradic.
- **Customizable palettes:** Generate combinations of 3 to 5 colors.
- **Reference colors:** Choose a base color for harmony-based generation.
- **Color locking:** Preserve individual colors while generating new combinations.
- **Color editing:** Edit, add, and remove colors.
- **Persistent storage:** Save palettes in PostgreSQL.
- **Saved palette management:** Search, load, and delete previously saved palettes.
- **Responsive design:** Interface adapted to desktop and mobile screens.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES Modules) |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database driver | node-postgres (`pg`) |

## Project Structure

```text
huedock/
├── assets/
├── css/
│   └── main.css
├── js/
│   ├── color-generation.js
│   ├── color-utils.js
│   ├── generator-ui.js
│   ├── saved-palettes-ui.js
│   ├── script.js
│   └── state.js
├── server/
│   ├── app.js
│   ├── database.js
│   ├── schema.sql
│   ├── package.json
│   └── package-lock.json
├── .gitignore
├── index.html
└── README.md
```

### Frontend Architecture

The frontend uses native JavaScript modules to separate responsibilities.

- `script.js` — Main application controller, event listeners, and API requests.
- `color-generation.js` — Color harmony algorithms and generation utilities.
- `color-utils.js` — Conversions between RGB, HEX, and HSL.
- `generator-ui.js` — Color card creation, rendering, and updates.
- `saved-palettes-ui.js` — Rendering of saved palettes.
- `state.js` — Application state module.

## How It Works

### Color Generation

HueDock provides multiple color generation modes based on relationships between hues on the color wheel.

Harmony-based generation uses the HSL color model to calculate related hues. The application then applies variations in saturation and lightness to create visually diverse palettes.

Users can lock individual colors to preserve them during subsequent generations.

### Palette Management

Users can save palettes through an Express REST API. Palette information and color values are stored in PostgreSQL.

Saved palettes can be retrieved, searched by name, loaded back into the generator, or deleted.

## Getting Started

### Prerequisites

- Node.js 20.6+ (or a newer supported version)
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone <repository-url>
cd huedock
```

Replace `<repository-url>` with the actual GitHub repository URL.

### 2. Install dependencies

Navigate to the server directory and install the dependencies:

```bash
cd server
npm install
```

On Windows PowerShell, use `npm.cmd install` if npm scripts are blocked.

### 3. Set up PostgreSQL

Create a PostgreSQL database called `huedock`.

Run the SQL statements provided in `server/schema.sql` against that database to create the required tables.

The database contains two related tables:

- `palettes`: stores palette names and identifiers.
- `colors`: stores HEX codes, their positions, and their associated palette.

### 4. Configure environment variables

Create a `.env` file inside the `server` directory:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=huedock
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
```

Replace the example values with your own PostgreSQL configuration.

The `.env` file is excluded from Git to protect database credentials.

### 5. Start the application

From the `server` directory, run:

```bash
node --env-file=.env app.js
```

Then visit:

**http://localhost:3000**

The Express server provides both the frontend and REST API.

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |
| GET | `/api/palettes` | Retrieve saved palettes |
| GET | `/api/palettes?search=...` | Search palettes by name |
| POST | `/api/palettes` | Create a palette |
| DELETE | `/api/palettes/:id` | Delete a palette |

### Example POST request

```json
{
  "paletteName": "Ocean Breeze",
  "colors": [
    "#1B4965",
    "#5FA8D3",
    "#CAE9FF"
  ]
}
```

## Project Status

**HueDock v1.0**

Core functionality implemented, including palette generation, customization, persistence, and management.