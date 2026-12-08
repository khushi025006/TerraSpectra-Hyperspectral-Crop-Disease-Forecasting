import csv
from pathlib import Path
from datetime import datetime

# Project directories
PROJECT_ROOT = Path(__file__).resolve().parents[1]

METADATA_FILE = (
    PROJECT_ROOT / "data" / "processed"
    / "trial_4_temporal_metadata.csv"
)

OUTPUT_DIR = PROJECT_ROOT / "results" / "validation"

# Expected temporal sequence
EXPECTED_IDS = [
    "1754", "1780", "1821", "1852",
    "1892", "1932", "1971"
]

EXPECTED_PLANT = "028/I"
EXPECTED_LEAF = "2"
EXPECTED_PART = "7"

# Read metadata
with open(METADATA_FILE, "r", newline="", encoding="utf-8-sig") as file:
    records = list(csv.DictReader(file))

# Select expected image records
selected = [
    row for row in records
    if row["image_id"] in EXPECTED_IDS
]

found_ids = [row["image_id"] for row in selected]

missing_ids = sorted(set(EXPECTED_IDS) - set(found_ids))

duplicate_ids = [
    image_id for image_id in EXPECTED_IDS
    if found_ids.count(image_id) > 1
]

# Verify consistency
plant_check = all(
    row["plant"] == EXPECTED_PLANT for row in selected
)

leaf_check = all(
    row["leaf"] == EXPECTED_LEAF for row in selected
)

part_check = all(
    row["part"] == EXPECTED_PART for row in selected
)

# Verify dates
dates = [
    datetime.strptime(row["date"], "%Y-%m-%d")
    for row in selected
]

unique_dates = len(set(dates)) == len(dates)
chronological = dates == sorted(dates)

# Overall validation
checks = {
    "All seven images found": len(selected) == 7 and not missing_ids,
    "No duplicate image records": not duplicate_ids,
    "Same plant": plant_check,
    "Same leaf": leaf_check,
    "Same leaf part": part_check,
    "Seven unique capture dates": unique_dates and len(dates) == 7,
    "Chronological capture order": chronological,
}

overall_status = (
    "PASS" if all(checks.values()) else "FAIL"
)

# Create output directory
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Save selected metadata
csv_output = OUTPUT_DIR / "verified_temporal_sequence.csv"

with open(csv_output, "w", newline="", encoding="utf-8") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=selected[0].keys()
    )
    writer.writeheader()
    writer.writerows(selected)

# Generate text report
report_output = OUTPUT_DIR / "temporal_sequence_validation_report.txt"

report = [
    "TEMPORAL SEQUENCE VALIDATION REPORT",
    "=" * 45,
    "",
    f"Overall Status: {overall_status}",
    f"Expected Images: {len(EXPECTED_IDS)}",
    f"Records Found: {len(selected)}",
    f"Plant: {EXPECTED_PLANT}",
    f"Leaf: {EXPECTED_LEAF}",
    f"Leaf Part: {EXPECTED_PART}",
    "",
    "VALIDATION CHECKS",
    "-" * 45,
]

for check, passed in checks.items():
    report.append(
        f"{check}: {'PASS' if passed else 'FAIL'}"
    )

report.extend([
    "",
    f"Missing IDs: {missing_ids}",
    f"Duplicate IDs: {duplicate_ids}",
    "",
    "IMAGE RECORDS",
    "-" * 45,
])

for row in sorted(selected, key=lambda item: item["date"]):
    report.append(
        f"Image {row['image_id']} | "
        f"Date: {row['date']} | "
        f"Plant: {row['plant']} | "
        f"Leaf: {row['leaf']} | "
        f"Part: {row['part']}"
    )

report.extend([
    "",
    "CONCLUSION",
    "-" * 45,
    (
        "All seven images belong to the same plant, leaf and "
        "leaf part in chronological order."
        if overall_status == "PASS"
        else "One or more validation checks failed. "
             "Review the metadata before further analysis."
    ),
])

report_text = "\n".join(report)

with open(report_output, "w", encoding="utf-8") as file:
    file.write(report_text)

print(report_text)

print("\nGenerated files:")
print(csv_output)
print(report_output)