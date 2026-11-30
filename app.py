from pathlib import Path
import csv
import json

import pandas as pd
from flask import Flask, jsonify, render_template


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

app = Flask(__name__)


def load_mesh_manifest():
    with (DATA_DIR / "mesh_manifest.json").open("r", encoding="utf-8") as handle:
        return json.load(handle)


def load_mesh_summary():
    with (DATA_DIR / "mesh_summary.csv").open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def load_furniture():
    with (DATA_DIR / "ikea_clean.csv").open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/meshes")
def mesh_list():
    manifest = load_mesh_manifest()
    summary_rows = load_mesh_summary()
    summary = {row["model_id"]: row for row in summary_rows}
    bounds = {}
    with (DATA_DIR / "mesh_bounds.json").open("r", encoding="utf-8") as handle:
        for row in json.load(handle):
            bounds[row["model_id"]] = row

    meshes = []
    for item in manifest:
        model_id = item["model_id"]
        measurement = summary[model_id]
        meshes.append({
            "model_id": model_id,
            "category": item["category"],
            "filename": item["filename"],
            "source_url": item["source_url"],
            "geometry": item["geometry"],
            "vertices": int(measurement["vertices"]),
            "triangles": int(measurement["triangles"]),
            "extent_x": float(measurement["extent_x"]),
            "extent_y": float(measurement["extent_y"]),
            "extent_z": float(measurement["extent_z"]),
            "surface_area": float(measurement["surface_area"]),
            "watertight": measurement["watertight"].lower() == "true",
            "bounds_min_xyz": bounds[model_id]["bounds_min_xyz"],
            "bounds_max_xyz": bounds[model_id]["bounds_max_xyz"],
        })
    return jsonify(meshes)


@app.route("/api/meshes/<model_id>")
def mesh_geometry(model_id):
    manifest = {item["model_id"]: item for item in load_mesh_manifest()}
    if model_id not in manifest:
        return jsonify({"error": "Mesh not found"}), 404
    geometry_path = DATA_DIR / manifest[model_id]["geometry"]
    with geometry_path.open("r", encoding="utf-8") as handle:
        payload = json.load(handle)
    return jsonify(payload)


@app.route("/api/furniture")
def furniture_records():
    return jsonify(load_furniture())


@app.route("/api/furniture/category-averages")
def category_averages():
    records = load_furniture()
    grouped = {}
    for row in records:
        try:
            price = float(row["price_sar"])
        except (TypeError, ValueError):
            continue
        if price < 0:
            continue
        category = row["category"]
        grouped.setdefault(category, []).append(price)
    result = []
    for category, prices in grouped.items():
        result.append({
            "category": category,
            "average_price_sar": sum(prices) / len(prices),
            "median_price_sar": float(pd.Series(prices).median()),
            "count": len(prices),
        })
    result.sort(key=lambda item: item["average_price_sar"], reverse=True)
    return jsonify(result)


@app.route("/api/furniture/categories")
def categories():
    records = load_furniture()
    values = sorted({row["category"] for row in records if row["category"]})
    return jsonify(values)


@app.route("/api/data/provenance")
def provenance():
    return jsonify({
        "ikea": {
            "title": "IKEA Furniture",
            "url": "https://www.kaggle.com/datasets/ahmedkallam/ikea-sa-furniture-web-scraping",
            "license": "Other (specified in description); no standard license identifier is stated",
            "license_note": "The Kaggle page says 'Licences' and links the IKEA Saudi source page. It does not specify a machine-readable public reuse license.",
            "source_date": "2020-04-20",
            "kaggle_metadata_version_date": "2020-04-21",
            "download_date": "2026-11-30",
            "row_count": 3694,
            "cleaned_row_count": 3694,
            "unique_item_ids": 2962,
            "currency": "Saudi Riyals (SAR)",
            "dimensions": "Centimeters (cm)",
            "historical_note": "Prices reflect the 2020 Saudi IKEA website snapshot and must not be treated as current prices.",
        },
        "modelnet": {
            "title": "ModelNet40 Chair Subset",
            "url": "https://modelnet.cs.princeton.edu",
            "instructor_folder": "https://drive.google.com/drive/folders/1i8I1LW76CKk8ZkmxFJRdoC1e-qOMSxCi?usp=drive_link",
            "coordinate_units": "Source model units; physical scale is not established",
        },
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
