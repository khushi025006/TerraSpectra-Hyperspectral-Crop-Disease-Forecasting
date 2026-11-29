"""
TerraSpectra - Temporal Leaf Symptom Analysis

Analyses the same tomato leaf across seven observation dates.
Uses manual polygon selection for accurate target-leaf isolation.
"""

import cv2
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from pathlib import Path


# --------------------------------------------------
# 1. PROJECT CONFIGURATION
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[1]

IMAGE_DIR = (
    PROJECT_ROOT
    / "data"
    / "raw"
    / "rgb"
    / "Alternaria_4th_trial"
)

OUTPUT_DIR = (
    PROJECT_ROOT
    / "results"
    / "symptom_analysis"
    / "temporal_corrected"
)
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# Seven observations of the same target leaf

OBSERVATIONS = [
    (1754, "2025-07-04"),
    (1780, "2025-07-07"),
    (1821, "2025-07-10"),
    (1852, "2025-07-14"),
    (1892, "2025-07-17"),
    (1932, "2025-07-21"),
    (1971, "2025-07-24"),
]


# --------------------------------------------------
# 2. MANUAL LEAF SELECTION
# --------------------------------------------------

def select_leaf_polygon(image_rgb, image_id):

    while True:

        fig, ax = plt.subplots(figsize=(9, 9))
        ax.imshow(image_rgb)

        ax.set_title(
            f"Image {image_id}\n"
            "Click around the TARGET LEAF.\n"
            "Middle-click to finish."
        )

        ax.axis("off")
        plt.tight_layout()

        print(f"\nSelect target leaf: {image_id}")
        print("Left-click around the leaf boundary.")
        print("Middle-click to finish.")

        points = plt.ginput(
            n=-1,
            timeout=0,
            show_clicks=True
        )

        plt.close(fig)

        if len(points) < 3:
            print("Please select at least 3 points.")
            continue

        polygon = np.rint(
            np.array(points)
        ).astype(np.int32)

        # Create preview mask

        mask = np.zeros(
            image_rgb.shape[:2],
            dtype=np.uint8
        )

        cv2.fillPoly(mask, [polygon], 255)

        # Display selected region

        preview = image_rgb.copy()

        overlay = np.zeros_like(preview)
        overlay[mask > 0] = [0, 255, 0]

        preview = cv2.addWeighted(
            preview, 0.65,
            overlay, 0.35,
            0
        )

        fig, axes = plt.subplots(1, 2, figsize=(12, 6))

        axes[0].imshow(preview)
        axes[0].set_title("Selected Target Leaf")

        axes[1].imshow(mask, cmap="gray")
        axes[1].set_title("Leaf Selection Mask")

        for ax in axes:
            ax.axis("off")

        plt.tight_layout()
        plt.show()

        choice = input(
            "\nIs the selected leaf boundary correct? (y/n): "
        ).strip().lower()

        if choice == "y":
            return polygon

        print("Let's select the leaf again.")


# --------------------------------------------------
# 3. LEAF MASK CREATION
# --------------------------------------------------

def create_leaf_mask(image_shape, polygon):

    mask = np.zeros(
        image_shape[:2],
        dtype=np.uint8
    )

    cv2.fillPoly(
        mask,
        [polygon],
        255
    )

    return mask


# --------------------------------------------------
# 4. COLOUR-BASED SYMPTOM CLASSIFICATION
# --------------------------------------------------

def analyse_leaf(image_bgr, leaf_mask):

    hsv = cv2.cvtColor(
        image_bgr,
        cv2.COLOR_BGR2HSV
    )

    hue = hsv[:, :, 0]
    saturation = hsv[:, :, 1]
    value = hsv[:, :, 2]

    leaf_pixels = leaf_mask > 0

    total_leaf_pixels = np.count_nonzero(
        leaf_pixels
    )

    # Brown regions

    brown_mask = (
        (hue <= 25)
        & (saturation >= 35)
        & (value <= 180)
        & leaf_pixels
    )

    # Yellow regions

    yellow_mask = (
        (hue >= 15)
        & (hue <= 38)
        & (saturation >= 35)
        & (value >= 60)
        & (~brown_mask)
        & leaf_pixels
    )

    # Green regions

    green_mask = (
        (hue >= 30)
        & (hue <= 95)
        & (saturation >= 35)
        & (value >= 35)
        & (~brown_mask)
        & (~yellow_mask)
        & leaf_pixels
    )

    green_pixels = np.count_nonzero(green_mask)
    yellow_pixels = np.count_nonzero(yellow_mask)
    brown_pixels = np.count_nonzero(brown_mask)

    classified_pixels = (
        green_pixels
        + yellow_pixels
        + brown_pixels
    )

    other_pixels = (
        total_leaf_pixels
        - classified_pixels
    )

    results = {
        "Total_Leaf_Pixels": total_leaf_pixels,

        "Green_Percentage": (
            green_pixels / total_leaf_pixels
        ) * 100,

        "Yellow_Percentage": (
            yellow_pixels / total_leaf_pixels
        ) * 100,

        "Brown_Percentage": (
            brown_pixels / total_leaf_pixels
        ) * 100,

        "Other_Percentage": (
            other_pixels / total_leaf_pixels
        ) * 100,
    }

    return results, green_mask, yellow_mask, brown_mask


# --------------------------------------------------
# 5. CREATE SYMPTOM VISUALIZATION
# --------------------------------------------------

def save_visualization(
    image_rgb,
    leaf_mask,
    green_mask,
    yellow_mask,
    brown_mask,
    image_id
):

    symptom_map = np.zeros_like(image_rgb)

    symptom_map[green_mask] = [0, 255, 0]

    symptom_map[yellow_mask] = [255, 255, 0]

    symptom_map[brown_mask] = [255, 0, 0]

    fig, axes = plt.subplots(
        1,
        3,
        figsize=(16, 6)
    )

    axes[0].imshow(image_rgb)
    axes[0].set_title(f"Original Image {image_id}")

    axes[1].imshow(leaf_mask, cmap="gray")
    axes[1].set_title("Selected Target Leaf")

    axes[2].imshow(symptom_map)
    axes[2].set_title("Colour-Based Region Analysis")

    for ax in axes:
        ax.axis("off")

    plt.tight_layout()

    output_path = (
        OUTPUT_DIR
        / f"{image_id}_temporal_analysis.png"
    )

    plt.savefig(
        output_path,
        dpi=300,
        bbox_inches="tight"
    )

    plt.close(fig)

    return output_path


# --------------------------------------------------
# 6. PROCESS ALL SEVEN OBSERVATIONS
# --------------------------------------------------
# 6. PROCESS ALL SEVEN OBSERVATIONS
# --------------------------------------------------

all_results = []

csv_path = OUTPUT_DIR / "temporal_symptom_results.csv"

for image_id, observation_date in OBSERVATIONS:

    print(f"\nProcessing image: {image_id}")

    image_path = IMAGE_DIR / f"{image_id}.png"

    image_bgr = cv2.imread(str(image_path))

    if image_bgr is None:
        raise FileNotFoundError(f"Image not found: {image_path}")

    image_rgb = cv2.cvtColor(
        image_bgr,
        cv2.COLOR_BGR2RGB
    )

    print("Image loaded:", image_bgr.shape)

    # Manually select the same target leaf
    polygon = select_leaf_polygon(
        image_rgb,
        image_id
    )

    # Generate leaf mask
    leaf_mask = create_leaf_mask(
        image_bgr.shape,
        polygon
    )

    # Analyse leaf colours
    results, green, yellow, brown = analyse_leaf(
        image_bgr,
        leaf_mask
    )

    # Save mask
    mask_path = OUTPUT_DIR / f"{image_id}_leaf_mask.png"

    if not cv2.imwrite(str(mask_path), leaf_mask):
        raise RuntimeError(f"Could not save mask: {mask_path}")

    # Save visualization
    graph_path = save_visualization(
        image_rgb,
        leaf_mask,
        green,
        yellow,
        brown,
        image_id
    )

    # Store numerical results
    row = {
        "Image_ID": image_id,
        "Date": observation_date,
        **results
    }

    all_results.append(row)

    # Save CSV immediately after each observation
    final_results = pd.DataFrame(all_results)

    final_results = final_results.sort_values(
        by="Date"
    )

    final_results.to_csv(
        csv_path,
        index=False
    )

    print("\nSymptom analysis results:")
    print(f"Total pixels : {results['Total_Leaf_Pixels']}")
    print(f"Green area   : {results['Green_Percentage']:.2f}%")
    print(f"Yellow area  : {results['Yellow_Percentage']:.2f}%")
    print(f"Brown area   : {results['Brown_Percentage']:.2f}%")
    print(f"Other area   : {results['Other_Percentage']:.2f}%")

    print("Mask saved:", mask_path)
    print("Graph saved:", graph_path)
    print("CSV updated:", csv_path)


# --------------------------------------------------
# 7. FINAL SUMMARY
# --------------------------------------------------

print("\n========================================")
print("TEMPORAL ANALYSIS COMPLETED")
print("========================================")

print(final_results.to_string(index=False))

print("\nCombined CSV:", csv_path)
print("\nAll seven observations processed!")

print("\nAll seven observations processed!")
# --------------------------------------------------

print("\n========================================")
print("TERRASPECTRA TEMPORAL SYMPTOM ANALYSIS")
print("========================================")

all_results = []

for image_id, observation_date in OBSERVATIONS:

    print(f"\nProcessing image: {image_id}")

    image_path = IMAGE_DIR / f"{image_id}.png"

    image_bgr = cv2.imread(str(image_path))

    if image_bgr is None:
        raise FileNotFoundError(
            f"Image not found: {image_path}"
        )

    image_rgb = cv2.cvtColor(
        image_bgr,
        cv2.COLOR_BGR2RGB
    )

    print("Image loaded:", image_bgr.shape)

    # Select target leaf manually

    polygon = select_leaf_polygon(
        image_rgb,
        image_id
    )

    # Generate mask

    leaf_mask = create_leaf_mask(
        image_bgr.shape,
        polygon
    )

    # Calculate colour percentages

    results, green, yellow, brown = analyse_leaf(
        image_bgr,
        leaf_mask
    )

    # Save mask

    mask_path = (
        OUTPUT_DIR
        / f"{image_id}_leaf_mask.png"
    )

    cv2.imwrite(
        str(mask_path),
        leaf_mask
    )

    # Save visualization

    graph_path = save_visualization(
        image_rgb,
        leaf_mask,
        green,
        yellow,
        brown,
        image_id
    )

    # Store numerical results

    row = {
        "Image_ID": image_id,
        "Date": observation_date,
        **results
    }

    all_results.append(row)

    print("\nSymptom analysis results:")

    print(f"Total pixels : {results['Total_Leaf_Pixels']}")

    print(
        f"Green area   : "
        f"{results['Green_Percentage']:.2f}%"
    )

    print(
        f"Yellow area  : "
        f"{results['Yellow_Percentage']:.2f}%"
    )

    print(
        f"Brown area   : "
        f"{results['Brown_Percentage']:.2f}%"
    )

    print(
        f"Other area   : "
        f"{results['Other_Percentage']:.2f}%"
    )

    print("Mask saved:", mask_path)
    print("Graph saved:", graph_path)


# --------------------------------------------------
# 7. SAVE COMBINED TEMPORAL DATASET
# --------------------------------------------------

final_results = pd.DataFrame(all_results)

final_results = final_results.sort_values(
    by="Date"
)

csv_path = (
    OUTPUT_DIR
    / "temporal_symptom_results.csv"
)

final_results.to_csv(
    csv_path,
    index=False
)


# --------------------------------------------------
# 8. FINAL SUMMARY
# --------------------------------------------------

print("\n========================================")
print("TEMPORAL ANALYSIS COMPLETED")
print("========================================")

print(final_results.to_string(index=False))

print("\nCombined CSV:", csv_path)

print("\nAll seven observations processed!")