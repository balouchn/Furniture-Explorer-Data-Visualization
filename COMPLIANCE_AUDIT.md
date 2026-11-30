# CPS 5745 Final Compliance Audit

Audit date: 30 November 2026

## Status legend

- **COMPLETE**: verified in the project and by tests
- **INCOMPLETE**: not completed
- **NEEDS VERIFICATION**: information or behavior exists, but it still requires external execution or user authorization

## Requirement checklist

| Requirement | Status | Evidence |
|---|---|---|
| Five ModelNet40 chair downloads and Colab inspection | COMPLETE | Final ZIP contains five JSON mesh exports plus `mesh_summary.csv`, `mesh_bounds.json`, and `mesh_manifest.json`; all five geometry counts match the summary CSV. |
| Vertex, face, bounding-box, surface-area, and watertight comparisons | COMPLETE | `README.md` and `data/mesh_summary.csv` contain the measured values; all five are all non-watertight. |
| Public Kaggle CSV dataset URL | COMPLETE | Kaggle URL is documented and resolves: `https://www.kaggle.com/datasets/ahmedkallam/ikea-sa-furniture-web-scraping`. |
| Kaggle license | NEEDS VERIFICATION | Kaggle identifies “Other (specified in description)” and the description links the IKEA Saudi source but gives no standard reuse license. The README states this limitation accurately. |
| Kaggle version/download date | COMPLETE | Source scrape date is 20 April 2020; Kaggle metadata date is 21 April 2020; project download date is 30 November 2026. |
| Kaggle columns, units, row count, and cleaning | COMPLETE | README documents all 14 source columns, SAR prices, centimeter dimensions, 3,694 source and cleaned rows, 2,962 item IDs, numeric conversion, text cleanup, and invalid-price handling. |
| Flask JSON mesh routes | COMPLETE | `/api/meshes` and `/api/meshes/<model_id>` tested with HTTP 200; five geometry routes return the exported vertices and triangles. |
| Flask cleaned furniture routes | COMPLETE | `/api/furniture`, `/api/furniture/categories`, and `/api/furniture/category-averages` tested with HTTP 200. |
| Three.js mesh viewer | COMPLETE | Viewer uses actual triangle-index geometry and OrbitControls. |
| Mesh selector and selected measurements | COMPLETE | Browser testing verified switching to `chair_0886` and updating selected mesh text. |
| At least two D3 charts | COMPLETE | Average historical price bar chart and width/height dimension scatter plot are both rendered. |
| Chart category filter | COMPLETE | `#category-filter` rerenders both charts; browser test verified “Chairs” reduces the bar chart to one category. |
| Tooltips | COMPLETE | Bar and scatter marks have mousemove tooltips; price, record count, name/category, and dimensions are shown. |
| Chart titles, axis labels, and units | COMPLETE | Titles and axis labels identify categories, SAR, width in cm, and height in cm. |
| Source links and dataset relationship explanation | COMPLETE | ModelNet40, instructor, and Kaggle links are included; README explicitly says no mesh/IKEA product match exists. |
| Colab preview notebook | NEEDS VERIFICATION | Notebook includes upload/extraction, dependency installation, Flask background startup, disabled debug mode, port 5000 iframe preview, and rerun instructions. Actual Colab execution is still host-runtime-dependent. |
| CPU deployment configuration | COMPLETE | `requirements.txt`, `Procfile`, and `render.yaml` provide Gunicorn/CPU-host startup configuration. |
| Public deployment URL | INCOMPLETE | No host account or deployment credentials are present; no public URL was invented. |
| Public URL browser test | INCOMPLETE | Requires the public URL to exist. |
| Two screenshots | COMPLETE | Screenshot files are valid 1280x1722 and 1216x567 PNG images. |
| Three genuine findings | COMPLETE | Evidence is listed below from actual mesh and catalog values. |
| AI collaboration note | COMPLETE | The note describes a rendered-mesh suggestion, its verification against geometry and browser behavior, and the retained triangle-index approach. |

## Three genuine findings

1. `chair_0886` has the largest measured bounding-box spans, 31.74999 × 36.0841 × 41.050184 source model units, and the largest surface area, 7994.963491 source-model-units squared.
2. `chair_0866` has 2,864 triangles and `chair_0884` has 453 vertices. This demonstrates that vertex count and triangle count are independent mesh-complexity measures.
3. In the 2020 cleaned IKEA catalog, Wardrobes have the highest category average price at 2,162.141949 SAR across 236 records; the Chairs category averages 1,048.932640 SAR across 481 records.

## ZIP verification

`Furniture_Explorer_Final.zip` contains 26 entries, including:

- `requirements.txt`
- `README.md`
- `app.py`
- `templates/index.html`
- `static/css/styles.css`
- `static/js/app.js`
- cleaned and original IKEA CSV files
- all mesh JSON geometry files
- mesh summary, bounds, and manifest
- Colab notebook
- both screenshots
- AI collaboration note

## Deployment attempt

No deployment was created because a public deployment requires an authenticated host account and repository or upload authorization. The current machine is not authenticated to GitHub (`gh auth status`: no logged-in GitHub host), and no Render, Railway, or Fly deployment CLI is available or configured.

Remaining manual steps:

1. Create or sign in to a Render account.
2. Create a new Python Web Service.
3. Upload or connect this project repository.
4. Use build command `pip install -r requirements.txt`.
5. Use start command `gunicorn app:app`.
6. Wait for a successful build, copy the assigned public URL, and test `/`, `/api/meshes`, `/api/furniture/categories`, and `/api/furniture/category-averages`.
