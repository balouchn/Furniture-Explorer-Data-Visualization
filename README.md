# Furniture Explorer – 3D Models & Furniture Analytics

A complete CPS 5745 Flask application that combines five actual ModelNet40 chair meshes with a cleaned Kaggle IKEA furniture catalog.

## Run locally

```powershell
cd "<project folder>"
python -m pip install -r requirements.txt
python data\cleaning.py
# Run the original Flask application
python app.py
```

Open <http://127.0.0.1:5000>.

To run the Streamlit Community Cloud version locally instead, use:

```powershell
streamlit run streamlit_app.py
```

The Streamlit entrypoint embeds the existing Flask-rendered page and reuses its existing routes and source data. The Three.js viewer, D3 charts, and interactions remain the same; it does not create a second dashboard.

For production-style serving:

```powershell
python -m pip install gunicorn
gunicorn app:app
```

The web host may use `Procfile` or `render.yaml`.

## JSON routes

| Route | Result |
|---|---|
| `/api/meshes` | Metadata and measurements for all five chair meshes |
| `/api/meshes/<model_id>` | Actual vertices and triangle indices |
| `/api/furniture` | Cleaned furniture records |
| `/api/furniture/categories` | Distinct furniture categories |
| `/api/furniture/category-averages` | Count, average, and median price by category |
| `/api/data/provenance` | Dataset provenance and unit information |

## Mesh provenance

The five original ModelNet40 chairs are preserved in `data/meshes/`. Original filenames and source links are preserved by `data/mesh_manifest.json`.

- ModelNet40: <https://modelnet.cs.princeton.edu>
- Instructor public folder: <https://drive.google.com/drive/folders/1i8I1LW76CKk8ZkmxFJRdoC1e-qOMSxCi?usp=drive_link>

Coordinates are reported only as **source model units**. The ModelNet40 files do not establish centimeters, inches, meters, or real product dimensions.

Measured from `mesh_summary.csv`:

| Model | Vertices | Triangles | X extent | Y extent | Z extent | Surface area | Watertight |
|---|---:|---:|---:|---:|---:|---:|---|
| chair_0884 | 453 | 688 | 20.9000 | 24.1250 | 41.0000 | 3550.8559 | No |
| chair_0885 | 1,537 | 1,448 | 20.0103 | 20.3000 | 42.9388 | 3268.9172 | No |
| chair_0886 | 3,062 | 2,408 | 31.7500 | 36.0841 | 41.0502 | 7994.9635 | No |
| chair_0866 | 2,585 | 2,864 | 24.4053 | 23.7287 | 30.8361 | 2958.0804 | No |
| chair_0869 | 1,116 | 1,374 | 21.6030 | 22.9240 | 29.7014 | 3888.0194 | No |

## IKEA dataset provenance

- Kaggle: <https://www.kaggle.com/datasets/ahmedkallam/ikea-sa-furniture-web-scraping>
- Kaggle title: IKEA Furniture
- Scrape/source date: 20 April 2020
- Kaggle metadata date: 21 April 2020
- Downloaded for this project: 30 November 2026
- Original source: IKEA Saudi Arabia furniture catalog
- License: Kaggle labels it “Other (specified in description).” The description links the scraped IKEA page but does not provide a standard machine-readable reuse license. Public reuse should be reviewed against the source terms.
- Historical context: Prices are the Saudi IKEA catalog snapshot from April 2020. They are not current prices.

### Columns and units

The supplied CSV has 14 columns:

`Unnamed: 0`, `item_id`, `name`, `category`, `price`, `old_price`, `sellable_online`, `link`, `other_colors`, `short_description`, `designer`, `depth`, `height`, `width`.

- `price`: Saudi Riyals (SAR)
- `depth`, `height`, `width`: centimeters (cm)
- `sellable_online`, `other_colors`: booleans
- Other columns: text or integer identifiers

The source file contains 3,694 rows and 2,962 unique `item_id` values. It has no exact duplicate rows.

### Cleaning

`data/cleaning.py` removes the CSV's export-only `Unnamed: 0` column, converts price and dimensions to numeric values, trims text fields, replaces missing text with blanks, and retains rows with valid non-negative prices. Missing dimensions remain missing. The cleaned CSV is `data/ikea_clean.csv`. It keeps all 3,694 source rows because no price invalidation or exact duplicate removal was required. Price values are renamed `price_sar`; dimensions are renamed `depth_cm`, `height_cm`, and `width_cm`.

The mesh and IKEA datasets are related only by the furniture/chair topic. No shared identifier exists, so no mesh is presented or matched as an IKEA product.

## Three findings

1. `chair_0886` has the largest source-unit bounding-box extents (31.7500 × 36.0841 × 41.0502) and the largest surface area (7994.9635).
2. `chair_0866` has the most triangles (2,864), while `chair_0884` has the fewest vertices (453). More vertices do not necessarily mean more triangles.
3. In the 2020 catalog, Wardrobes have the highest category average: about 2,162.14 SAR across 236 records; Sofas & armchairs average about 2,004.02 SAR across 428 records.

## Required checklist

- [x] PDF requirements read and used as the final authority
- [x] Five mesh exports extracted and inspected
- [x] Mesh counts, bounds, surface area, and watertight status preserved
- [x] Kaggle IKEA source, scrape date, units, row count, cleaning, and license limitation documented
- [x] Flask application implemented
- [x] Mesh and furniture JSON routes implemented
- [x] Actual Three.js geometry loaded
- [x] Mesh selector implemented
- [x] Two interactive D3 charts implemented
- [x] Category filter, tooltips, titles, and axis units implemented
- [x] Colab demonstration notebook prepared
- [x] Streamlit Community Cloud entrypoint prepared while preserving the original Flask dashboard
- [x] Local Flask and endpoint testing completed
- [x] Streamlit wrapper tested locally with the existing viewer, charts, filter, tooltips, and source links
- [x] Browser test confirms all five mesh options, Three.js canvas, both D3 charts, and category filter
- [x] Mesh and filter interactions verified in Chromium with no captured console/page errors
- [x] Two working screenshots captured
- [ ] Public deployment URL (requires a host account and credentials; not claimed here)
- [ ] Public URL browser test (pending deployment)

## Testing results

- Flask started with debug mode disabled on port 5000.
- `/` returned HTTP 200.
- `/api/meshes` returned five mesh records.
- Every individual mesh geometry route returned HTTP 200 and matched the exported vertex/triangle counts.
- `/api/furniture` returned all 3,694 cleaned records.
- `/api/furniture/categories` returned 17 categories.
- `/api/furniture/category-averages` returned 17 aggregate records.
- Chromium browser test passed; mesh selector, category filter, Three.js canvas, average-price chart, and dimension chart were visible and interactive.
- The Streamlit wrapper also passed Chromium testing with the exact dependency versions pinned in `requirements.txt`, including mesh measurements, source links, chart units, filter, and tooltip.

Screenshots:

- `screenshots/01_3d_mesh_viewer.png`
- `screenshots/02_furniture_analytics.png`

## Colab preview

Open `Furniture_Explorer_Colab.ipynb` in Colab. Upload the project ZIP or clone the project, install dependencies, run the Flask process with `debug=False`, and use:

```python
from google.colab import output
output.serve_kernel_port_as_iframe(5000, height=700)
```

The preview is temporary. Rerun all setup cells after restarting the runtime.

## Deployment

The repository is prepared for `gunicorn` on Render or another CPU Python host. The host build command is `pip install -r requirements.txt`; the start command is `gunicorn app:app`. Before publishing, test `/`, `/api/meshes`, `/api/meshes/chair_0884`, `/api/furniture/categories`, and `/api/furniture/category-averages`.

No credentials or API keys are included.

## Publish on Streamlit Community Cloud

The Streamlit Cloud entrypoint is `streamlit_app.py`. Keep it at the repository root beside `requirements.txt`. The wrapper embeds the existing Flask template, CSS, and JavaScript into the Streamlit page and supplies data from the same Flask routes. Community Cloud serves the Streamlit app; it does not run Flask as an independent public web server.

### Upload these project files to GitHub

The easiest option is to upload the complete project folder. At minimum, keep this structure:

```text
streamlit_app.py
app.py
requirements.txt
README.md
templates/
  index.html
static/
  css/styles.css
  js/app.js
data/
  ikea_clean.csv
  mesh_manifest.json
  mesh_summary.csv
  mesh_bounds.json
  meshes/
    chair_0866.json
    chair_0869.json
    chair_0884.json
    chair_0885.json
    chair_0886.json
```

Keep the original `data/ikea.csv` and `data/cleaning.py` too if you want the complete data-cleaning workflow in the repository. The rendered app needs the cleaned file and all five mesh JSON files.

### Publish

1. Sign in to GitHub and create a repository. Upload the project files above and commit them to the default branch.
2. Sign in at <https://share.streamlit.io/> with the same GitHub account.
3. Choose **Create app**, select the repository and branch, and set **Main file path** to `streamlit_app.py`.
4. Choose **Deploy** and wait for the build to finish.
5. Open the assigned app URL. Check the five-model selector, both charts, category filter, and source links.

`requirements.txt` pins Streamlit and the existing Python dependencies. No secrets or environment variables are required.
