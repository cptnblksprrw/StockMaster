# StockMaster

StockMaster is a web-based inventory management application designed to help warehouses and small businesses track physical inventory, organize products, manage stock availability, and identify individual items using barcodes.

Originally developed as a University of Regina ENSE 374 software engineering project, StockMaster provides a foundation for a practical warehouse management system.

> **Project status:** Development prototype. The migration from local MongoDB to MongoDB Atlas is incomplete. Some workflows require additional development before they can be relied on in production.

## Features

The current codebase contains the following workflows. Their presence in the code does not mean they have been verified end to end.

| Feature | Description |
| --- | --- |
| Inventory overview | View item counts, inventory value, recent additions, and product templates. |
| Inventory management | Add individual items, view item details, and delete selected records. |
| Product templates | Store reusable product specifications and generate multiple individually tracked items from a template. |
| Stock availability | Track items as `in stock` or `sold`. |
| Search | Search inventory by name, description, or category, and search item groups. |
| Groups / orders | Group selected items together, view group contents, edit group names, and delete groups. |
| Barcode identification | Assign barcode identifiers to inventory items and render barcode graphics on detail pages. |
| Barcode lookup | Look up an item using its barcode. |
| Label printing | Client-side DYMO integration for individual and batch barcode labels; requires local configuration. |
| Item images | Upload an optional image when creating an item or template. |

The application also contains pagination controls, although database-side pagination is not yet implemented.

## Technology stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js |
| Web server | Express 4 |
| Frontend | EJS, HTML, CSS, JavaScript, Bootstrap 5 |
| Database | MongoDB Atlas |
| Data access | MongoDB Node.js driver and Mongoose |
| Configuration | dotenv |
| File uploads | Multer |
| Barcode rendering | JsBarcode |
| Label printing | DYMO JavaScript framework |
| Development | Nodemon |

## Getting started

### Prerequisites

- Node.js (a currently supported LTS release is recommended) and npm
- Git
- A MongoDB Atlas cluster, database user, and network access configured for the development machine
- A web browser
- Optional: a compatible barcode scanner and DYMO label printer for testing hardware workflows

### 1. Clone the repository

```bash
git clone https://github.com/cptnblksprrw/StockMaster.git
cd StockMaster
```

### 2. Install dependencies

```bash
npm ci
```

The repository includes a package lockfile. If you intentionally need to update dependencies, use `npm install` instead.

### 3. Configure the database

Create a **.env** file in the project root:

```dotenv
DB_CLUSTER=your-cluster.example.mongodb.net
DB_USER=your-database-user
DB_PASSWORD=your-database-password
DB_NAME=stockmaster
PORT=3000
```

| Variable | Description |
| --- | --- |
| `DB_CLUSTER` | Atlas cluster hostname only, without `mongodb+srv://` or a trailing path. |
| `DB_USER` | MongoDB database user, not your Atlas account login. |
| `DB_PASSWORD` | Database user password; URI-reserved characters must be percent-encoded because the application interpolates it into the connection string. |
| `DB_NAME` | Name of the MongoDB database used by the application. |
| `PORT` | Optional HTTP port; defaults to `3000`. |

Use a separate development database and keep real credentials out of version control. The repository's `.gitignore` excludes `.env`.

The application uses `mongodb+srv://` to connect to Atlas. Local MongoDB is not currently configurable through the environment variables alone.

### 4. Prepare the uploads directory

Ensure the `uploads/` directory exists in the project root and is writable by the application.

On macOS/Linux:

```bash
mkdir -p uploads
```

On Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force uploads
```

### 5. Start the application

```bash
npm run start-dev
```

Open [http://localhost:3000](http://localhost:3000).

To start the Node.js server without automatic reload:

```bash
node app.js
```

A successful Atlas connection ping should appear in the terminal. This only verifies connectivity through the native MongoDB driver; Mongoose-backed routes still require the migration work described below.

## Project structure

```text
StockMaster/
├── app.js                       # Express server, database setup and routes
├── models/
│   ├── Item.js                  # Individual inventory item schema
│   ├── Template.js              # Reusable product template schema
│   └── Group.js                 # Group / order schema
├── views/                       # Server-rendered EJS pages
│   └── partials/                # Shared inventory, scanning and template UI
├── public/
│   ├── js/                      # Browser interactions and printing
│   ├── styles/                  # Application styles
│   └── img/                     # Static images
├── uploads/                     # Local image storage (create if missing)
├── package.json                 # Dependencies and development commands
├── package-lock.json            # Locked dependency versions
├── .gitignore
└── README.md
```

## Data model

StockMaster uses three main MongoDB collections:

| Collection | Purpose |
| --- | --- |
| `items` | Individual physical inventory records containing manufacturer, colour, style, measurements, category, price, description, barcode, image path, and stock availability. |
| `templates` | Reusable product specifications with an item count used for generating inventory. |
| `groups` | Named collections of items, identified by a group barcode and references to item IDs. |

Items are individually tracked rather than represented solely by an aggregate quantity. A group can reference multiple items. The template generation route copies product attributes into new item records; a persistent item-to-template reference is not currently implemented.

## Main application routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Inventory overview |
| GET | `/inventory` | Inventory listing |
| POST | `/create` | Create an item or template, optionally with an image |
| GET | `/item/:id` | Item details |
| POST | `/item/:id/availability` | Change an item's stock status |
| GET | `/searchItems` | Search inventory |
| POST | `/templates/:templateId/generate-items` | Generate items from a template |
| GET | `/template-details/:id` | Template details |
| GET / POST | `/scan-item` | Barcode lookup page / submission |
| GET / POST | `/create-group` | Prepare / create an item group |
| GET | `/groups` | Group listing |
| GET | `/group/:id` | Group details |
| POST | `/inventory/deleteSelected` | Delete selected items |
| POST | `/inventory/barcodes` | Retrieve selected item barcodes |

These are primarily application and form-handling routes, not a versioned public REST API.

## Barcode scanning and printing

Barcode lookup is designed around a scanner or manual input supplying a barcode string. No particular scanner model is required by the application code.

The printing scripts use the DYMO browser framework and a local label template with an object named `BarcodeObject0`. Both `public/js/inventory-handlers.js` and `public/js/details-handlers.js` currently reference a developer-specific absolute Windows path.

Before printing can be tested on another workstation, configure the label template path for that machine and install compatible DYMO software and drivers. Printing is hardware-dependent and has not been verified as part of this documentation update.

## Testing

There is currently no automated test command defined in `package.json`. Once database access is made consistent, test the following workflows against a disposable development database:

- [ ] Start the server and load the overview.
- [ ] Create an inventory item with and without an image.
- [ ] View the saved item and verify its barcode and availability.
- [ ] Create a template and generate multiple items with distinct barcodes.
- [ ] Search inventory and check pagination.
- [ ] Scan an existing barcode and handle an unknown barcode.
- [ ] Create a group, inspect its items, and verify availability changes.
- [ ] Delete selected items and check for dangling group references.
- [ ] Print a single label and a batch of labels on a configured workstation.

Do not use live warehouse data or production printers for development tests.

## Known limitations

- **Database access:** The native MongoDB driver is configured for Atlas, but the Mongoose connection is commented out. Routes using model queries, saves, or updates can fail or time out until this is resolved.
- **Data consistency:** Native-driver inserts bypass Mongoose save hooks and validation. Generated names, timestamps, and unique barcode enforcement need to be reviewed.
- **Overview:** Aggregation and recent-item queries return cursors that are not fully materialized, so dashboard values and recent-item rendering need correction.
- **Pagination:** The inventory route calculates page offsets and totals but currently fetches all items without applying skip/limit.
- **Group creation:** The GET route that prepares a group also marks selected inventory as sold before the group is actually saved.
- **Scanning:** The scan form uses GET, while the barcode lookup handler expects POST. The submission wiring needs to be aligned.
- **Printing and images:** Printing depends on a workstation-specific label path; uploaded images are stored on the server's local filesystem.
- **Security:** Authentication, authorization, robust request validation, and upload safeguards are not yet implemented.
- **Deployment:** No production deployment procedure or automated test suite has been established in the inspected application configuration.

## Recommended development roadmap

1. **Stabilize the existing application**
   - Standardize database access and connection management.
   - Fix inventory creation, overview calculations, pagination, and barcode lookup.
   - Ensure group creation changes stock only after successful confirmation.
2. **Prepare for real warehouse use**
   - Add user authentication and role-based permissions.
   - Add validation, secure image storage, and audit history.
   - Make barcode printing portable across workstations.
3. **Improve maintainability**
   - Separate routes, services, and database logic from the main server file.
   - Add automated unit, integration, and workflow tests.
   - Establish CI checks and documented deployment and backup procedures.
4. **Extend functionality**
   - Evaluate search improvements, reporting, stock movement history, and additional warehouse workflows based on business requirements.

This roadmap is a proposed next step, not a list of completed features.

## Development guidelines

- Keep changes small and focused; use branches and pull requests for review.
- Test changes against a dedicated development database.
- Never commit credentials, customer data, or unnecessary uploaded files.
- Update this README when setup instructions or supported workflows change.
- For AI-assisted contributions, inspect existing code before making changes, distinguish verified functionality from planned work, and include a summary of tests and known limitations in the pull request.

## Project background

Originally developed for the ENSE 374 course at the University of Regina. The project is intended to evolve into a practical inventory management tool for warehouse operations.

The package metadata declares an ISC license. Refer to repository licensing information before distributing or reusing the project.
