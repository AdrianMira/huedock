# HueDock

A full-stack web application for generating, customizing, and saving color palettes. The application runs locally.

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
git clone https://github.com/AdrianMira/huedock
cd huedock
```


### 2. Install dependencies

Navigate to the server directory and install the dependencies:

```bash
cd server
npm ci
```

On Windows PowerShell, use `npm.cmd ci` if npm scripts are blocked.

### 3. Set up PostgreSQL

Create a PostgreSQL database called `huedock`.

Connect to the `huedock` database with `psql -U YOUR_POSTGRES_USER -d huedock` or pgAdmin. Run the following SQL as the same PostgreSQL role configured for the app, or grant that role access to the tables and sequences.

~~~sql
CREATE TABLE palettes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL
);

CREATE TABLE colors (
    palette_id INTEGER NOT NULL REFERENCES palettes(id) ON DELETE CASCADE,
    hex_code VARCHAR(7) NOT NULL,
    position INTEGER NOT NULL,
    PRIMARY KEY (palette_id, position)
);
~~~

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
| POST | `/api/palettes` | Create a palette |
| DELETE | `/api/palettes/:id` | Delete a palette |

### Request and response details

- `GET /api/health` returns HTTP 200 when Express responds. It does not check the PostgreSQL connection.
- `GET /api/palettes` returns HTTP 200 with an array of objects containing `id`, `paletteName` and `colors`. Pass the optional `search` query parameter to filter by name case-insensitively. Colors are returned in their saved order.
- `POST /api/palettes` expects JSON with a name of 1–50 characters after trimming and 3–5 six-digit HEX colors. It returns HTTP 201 with the saved palette and uppercase color codes, or HTTP 400 when validation fails. Palette and colors are written in one transaction.
- `DELETE /api/palettes/:id` returns HTTP 200 on deletion, HTTP 400 for an invalid ID, or HTTP 404 if the palette does not exist. The foreign key deletes the associated colors.
- Server-side failures are returned as HTTP 500 with a JSON message.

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
