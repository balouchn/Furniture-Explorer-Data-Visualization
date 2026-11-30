import json
import re
from pathlib import Path

import streamlit as st

from app import app as flask_app


PROJECT_DIR = Path(__file__).resolve().parent


def _api_data(client, path):
    response = client.get(path)
    if response.status_code != 200:
        raise RuntimeError(f"Could not load {path}: HTTP {response.status_code}")
    return response.get_json()


@st.cache_data(show_spinner="Preparing the furniture dashboard...")
def build_dashboard_html():
    with flask_app.test_client() as client:
        data = {
            "/api/meshes": _api_data(client, "/api/meshes"),
            "/api/furniture/categories": _api_data(client, "/api/furniture/categories"),
            "/api/furniture/category-averages": _api_data(
                client, "/api/furniture/category-averages"
            ),
            "/api/data/provenance": _api_data(client, "/api/data/provenance"),
        }
        data["/api/furniture"] = [
            {
                key: row[key]
                for key in ("name", "category", "price_sar", "width_cm", "height_cm")
            }
            for row in _api_data(client, "/api/furniture")
        ]
        for mesh in data["/api/meshes"]:
            path = f"/api/meshes/{mesh['model_id']}"
            data[path] = _api_data(client, path)

    template = flask_app.test_client().get("/").get_data(as_text=True)
    css = (PROJECT_DIR / "static" / "css" / "styles.css").read_text(encoding="utf-8")
    javascript = (PROJECT_DIR / "static" / "js" / "app.js").read_text(encoding="utf-8")

    template = re.sub(
        r'<link[^>]+href="[^"]*static/css/styles\.css"[^>]*>',
        f"<style>{css}</style>",
        template,
    )
    serialized_data = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    serialized_data = (
        serialized_data.replace("&", "\\u0026")
        .replace("<", "\\u003c")
        .replace(">", "\\u003e")
    )
    inline_scripts = f"""
<script>
  const dashboardApiData = {serialized_data};
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, options) => {{
    const url = typeof input === "string" ? input : input.url;
    if (Object.prototype.hasOwnProperty.call(dashboardApiData, url)) {{
      return Promise.resolve(new Response(JSON.stringify(dashboardApiData[url]), {{
        status: 200,
        headers: {{ "Content-Type": "application/json" }}
      }}));
    }}
    return originalFetch(input, options);
  }};
</script>
<script type="module">{javascript}</script>
"""
    template = re.sub(
        r'<script type="module" src="[^"]*static/js/app\.js"></script>',
        lambda _: inline_scripts,
        template,
    )
    return template


st.set_page_config(
    page_title="Furniture Explorer – 3D Models & Furniture Analytics",
    layout="wide",
)
st.iframe(build_dashboard_html(), height=1620)
