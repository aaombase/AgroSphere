"""
main.py — Yield Prediction Engine (Local Test Runner)
======================================================
Run this file directly to validate the full pipeline.

  python main.py

Tests 5 scenarios:
  1. Punjab Wheat       — full sensor suite, healthy NDVI
  2. Maharashtra Cotton — heat stress + low moisture
  3. Karnataka Ragi     — minimal data (NDVI only)
  4. Known unknown crop — default fallback path
  5. No NDVI, all sensors — sensor-driven confidence
"""

import sys
import os

# Ensure yield-engine root is on the path regardless of where Python is invoked
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from services.yield_calculator import YieldCalculator


def divider(title: str) -> None:
    width = 58
    print("\n" + "═" * width)
    print(f"  {title}")
    print("═" * width)


def run_test(
    calculator : YieldCalculator,
    label      : str,
    **kwargs,
) -> None:
    """Run a single prediction and print the formatted result."""
    divider(label)
    result = calculator.predict(**kwargs)
    print()
    print(result)                          # pretty __str__ table
    print()
    print("  Raw dict :", result.to_dict())


def main() -> None:
    print("\n" + "╔" + "═" * 56 + "╗")
    print("║       AgroSphere AI — Yield Prediction Engine         ║")
    print("║              Phase 1 — Deterministic Mode             ║")
    print("╚" + "═" * 56 + "╝")

    calculator = YieldCalculator()

    # ── Test 1: Ideal conditions — Punjab Wheat ──────────────────────────────
    run_test(
        calculator,
        label         = "TEST 1 | Punjab Wheat — Full Sensors (Ideal)",
        region        = "punjab",
        crop          = "wheat",
        mean_ndvi     = 0.72,
        soil_moisture = 38.0,    # % — healthy
        temperature   = 24.0,    # °C — optimal
        humidity      = 60.0,    # % — optimal
        crop_height   = 80.0,    # cm — near maturity
        N=75.0, P=38.0, K=55.0,  # mg/kg — near ideal
    )

    # ── Test 2: Heat + dry stress — Maharashtra Cotton ───────────────────────
    run_test(
        calculator,
        label         = "TEST 2 | Maharashtra Cotton — Heat + Drought Stress",
        region        = "maharashtra",
        crop          = "cotton",
        mean_ndvi     = 0.38,
        soil_moisture = 12.0,    # % — near critical
        temperature   = 41.0,    # °C — heat stress
        humidity      = 28.0,    # % — too dry
        crop_height   = 70.0,    # cm — below expected (120 cm)
        N=40.0, P=15.0, K=30.0,  # mg/kg — nutrient deficient
    )

    # ── Test 3: NDVI only — Karnataka Ragi ───────────────────────────────────
    run_test(
        calculator,
        label     = "TEST 3 | Karnataka Ragi — NDVI Only (No Sensors)",
        region    = "karnataka",
        crop      = "ragi",
        mean_ndvi = 0.55,
    )

    # ── Test 4: Unknown region, known crop — fallback to default ─────────────
    run_test(
        calculator,
        label         = "TEST 4 | Unknown Region — Fallback to Default Baseline",
        region        = "zanzibar",       # not in CSV → falls back to 'default'
        crop          = "maize",
        mean_ndvi     = 0.60,
        soil_moisture = 30.0,
        temperature   = 28.0,
    )

    # ── Test 5: No NDVI at all — sensor-driven ───────────────────────────────
    run_test(
        calculator,
        label         = "TEST 5 | Andhra Pradesh Rice — No NDVI, Full Sensors",
        region        = "andhra_pradesh",
        crop          = "rice",
        mean_ndvi     = None,
        soil_moisture = 45.0,
        temperature   = 30.0,
        humidity      = 72.0,
        crop_height   = 95.0,
        N=85.0, P=42.0, K=62.0,
    )

    print("\n" + "╔" + "═" * 56 + "╗")
    print("║          All tests completed successfully.             ║")
    print("╚" + "═" * 56 + "╝\n")


if __name__ == "__main__":
    main()
