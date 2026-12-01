from pathlib import Path

import pandas as pd
import matplotlib.pyplot as plt


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent

RESULTS_DIR = (
    PROJECT_ROOT
    / "results"
    / "symptom_analysis"
    / "temporal_corrected"
)

CSV_PATH = RESULTS_DIR / "temporal_symptom_results.csv"

OUTPUT_PATH = RESULTS_DIR / "temporal_symptom_trend.png"


def main():

    # Check whether the CSV exists
    if not CSV_PATH.exists():
        raise FileNotFoundError(
            f"Results CSV not found: {CSV_PATH}"
        )

    # Load existing temporal analysis results
    df = pd.read_csv(CSV_PATH)

    # Convert dates into datetime format
    df["Date"] = pd.to_datetime(df["Date"])

    # Sort observations chronologically
    df = df.sort_values("Date")

    # Create the trend chart
    plt.figure(figsize=(12, 6))

    plt.plot(
        df["Date"],
        df["Green_Percentage"],
        marker="o",
        linewidth=2,
        label="Green (%)"
    )

    plt.plot(
        df["Date"],
        df["Yellow_Percentage"],
        marker="o",
        linewidth=2,
        label="Yellow (%)"
    )

    plt.plot(
        df["Date"],
        df["Brown_Percentage"],
        marker="o",
        linewidth=2,
        label="Brown (%)"
    )

    # Chart formatting
    plt.title(
        "Temporal Leaf Colour Changes",
        fontsize=16
    )

    plt.xlabel("Observation Date")
    plt.ylabel("Percentage of Selected Leaf Area")

    plt.xticks(
        df["Date"],
        df["Date"].dt.strftime("%d %b %Y"),
        rotation=30
    )

    plt.grid(True, linestyle="--", alpha=0.5)
    plt.legend()
    plt.tight_layout()

    # Save the chart
    plt.savefig(
        OUTPUT_PATH,
        dpi=300,
        bbox_inches="tight"
    )

    plt.close()

    print("\nTEMPORAL TREND CHART CREATED SUCCESSFULLY!")
    print(f"Saved at: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()