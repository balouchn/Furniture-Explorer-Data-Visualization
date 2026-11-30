from pathlib import Path

import pandas as pd


BASE = Path(__file__).resolve().parent
SOURCE = BASE / "ikea.csv"
OUTPUT = BASE / "ikea_clean.csv"

df = pd.read_csv(SOURCE)
df = df.drop(columns=["Unnamed: 0"], errors="ignore")
df["price"] = pd.to_numeric(df["price"], errors="coerce")
df["depth"] = pd.to_numeric(df["depth"], errors="coerce")
df["height"] = pd.to_numeric(df["height"], errors="coerce")
df["width"] = pd.to_numeric(df["width"], errors="coerce")

for column in ("name", "category", "old_price", "other_colors", "short_description", "designer", "link"):
    df[column] = df[column].fillna("").astype(str).str.strip()

clean = df.copy()
clean = clean.rename(columns={
    "price": "price_sar",
    "depth": "depth_cm",
    "height": "height_cm",
    "width": "width_cm",
})

for column in ("price_sar", "depth_cm", "height_cm", "width_cm"):
    clean[column] = pd.to_numeric(clean[column], errors="coerce")
clean["category"] = clean["category"].replace("", pd.NA).fillna("Unknown")
clean = clean[clean["price_sar"].notna() & (clean["price_sar"] >= 0)].copy()
clean.to_csv(OUTPUT, index=False)

print({
    "source_rows": len(df),
    "cleaned_rows": len(clean),
    "dropped_rows": len(df) - len(clean),
    "exact_duplicate_rows": int(clean.duplicated().sum()),
    "unique_item_ids": int(clean["item_id"].nunique()),
})
