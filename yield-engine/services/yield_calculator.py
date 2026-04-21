"""
services/yield_calculator.py — Yield Prediction Engine
=======================================================
Core orchestrator:
  1. Loads baseline yields from CSV.
  2. Looks up baseline for requested (region, crop).
  3. Calls ndvi_service  → health_index
  4. Calls sensor_service → stress_factor, weather_factor
  5. Applies the final yield formula.
  6. Computes a confidence_score.
  7. Returns a populated YieldPrediction dataclass.

Final Formula
-------------
  expected_yield = baseline_yield
                   × health_adjustment   (derived from health_index)
                   × stress_factor
                   × weather_factor

Health Adjustment
-----------------
  health_adjustment = HEALTH_BASELINE + health_index × HEALTH_SCALE_RANGE
  Where:
    HEALTH_BASELINE    = 0.6   (a field with health_index=0 still has 60 % yield)
    HEALTH_SCALE_RANGE = 0.6   (peak health adds up to 60 %, total 120 % possible)

  This avoids zeroing out yield just because NDVI is low — crops can survive
  with limited photosynthesis. The 20 % bonus at peak reflects ideal conditions.
"""

import csv
import os
from typing import Optional

from config import BASELINE_CSV, CONFIDENCE_WEIGHTS
from models.yield_model import YieldPrediction
from services.ndvi_service   import compute_health_index
from services.sensor_service import compute_stress_factor, compute_weather_factor

# ── Health adjustment anchors ─────────────────────────────────────────────────
HEALTH_BASELINE    = 0.60   # minimum yield fraction when health_index = 0
HEALTH_SCALE_RANGE = 0.60   # additional headroom at health_index = 1 (total = 1.2)


class YieldCalculator:
    """
    Stateful calculator that pre-loads the baseline CSV once and
    provides a predict() method for individual field queries.
    """

    def __init__(self):
        self._baseline: dict[tuple[str, str], float] = {}
        self._load_baseline()

    # ── Data loading ──────────────────────────────────────────────────────────

    def _load_baseline(self) -> None:
        """Parse baseline_yields.csv into an in-memory dict keyed by (region, crop)."""
        if not os.path.exists(BASELINE_CSV):
            raise FileNotFoundError(
                f"Baseline CSV not found: {BASELINE_CSV}\n"
                "Make sure data/baseline_yields.csv exists."
            )

        with open(BASELINE_CSV, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                key = (row["region"].strip().lower(), row["crop"].strip().lower())
                self._baseline[key] = float(row["baseline_yield_tph"])

        print(f"[YieldCalculator] Loaded {len(self._baseline)} baseline entries.")

    def _lookup_baseline(self, region: str, crop: str) -> tuple[float, bool]:
        """
        Try exact (region, crop) match → fall back to (default, crop).
        Returns (baseline_yield_tph, exact_match_bool).
        """
        key_exact   = (region.lower(), crop.lower())
        key_default = ("default", crop.lower())

        if key_exact in self._baseline:
            return self._baseline[key_exact], True

        if key_default in self._baseline:
            print(f"  [WARN] No exact match for ({region}, {crop}). "
                  "Using default baseline.")
            return self._baseline[key_default], False

        # Absolute fallback — generic value with low confidence
        print(f"  [WARN] No baseline at all for crop '{crop}'. Using 3.0 t/ha.")
        return 3.0, False

    # ── Confidence scoring ────────────────────────────────────────────────────

    def _compute_confidence(
        self,
        mean_ndvi     : Optional[float],
        sensor_inputs : dict,
        baseline_exact: bool,
        stress_factor : float,
        health_index  : float,
    ) -> float:
        """
        Weighted confidence score (0.0–1.0).

        Components
        ----------
        ndvi_present       : 1 if mean_ndvi was provided, else 0.
        sensor_completeness: fraction of optional sensors provided (0–1).
        baseline_exact     : 1 if exact region+crop matched in CSV, else 0.
        data_consistency   : 1 if NDVI is in a plausible range for the
                             observed stress (cross-checks internal consistency).
        """
        w = CONFIDENCE_WEIGHTS

        # 1. NDVI presence
        ndvi_score = 1.0 if mean_ndvi is not None else 0.0

        # 2. Sensor completeness
        optional_keys = ["soil_moisture", "temperature", "humidity",
                         "crop_height", "N", "P", "K"]
        provided = sum(1 for k in optional_keys if sensor_inputs.get(k) is not None)
        sensor_score = provided / len(optional_keys)

        # 3. Baseline exact match
        baseline_score = 1.0 if baseline_exact else 0.3

        # 4. Data consistency
        # A very high health_index combined with a very low stress_factor is suspicious
        # (sensors say bad, NDVI says great) → reduce consistency score.
        if health_index > 0.75 and stress_factor < 0.55:
            consistency = 0.5   # conflicting signals
        elif health_index < 0.3 and stress_factor > 0.90:
            consistency = 0.6   # moderate conflict
        else:
            consistency = 1.0   # signals are coherent

        confidence = (
            w["ndvi_present"]        * ndvi_score
            + w["sensor_completeness"] * sensor_score
            + w["baseline_exact"]      * baseline_score
            + w["data_consistency"]    * consistency
        )
        return round(min(max(confidence, 0.0), 1.0), 4)

    # ── Main prediction entry point ───────────────────────────────────────────

    def predict(
        self,
        region        : str,
        crop          : str,
        mean_ndvi     : Optional[float] = None,
        soil_moisture : Optional[float] = None,
        temperature   : Optional[float] = None,
        humidity      : Optional[float] = None,
        crop_height   : Optional[float] = None,
        N             : Optional[float] = None,
        P             : Optional[float] = None,
        K             : Optional[float] = None,
    ) -> YieldPrediction:
        """
        Run the full yield prediction pipeline.

        Parameters
        ----------
        region        : Geographic region name (e.g. "punjab").
        crop          : Crop name (e.g. "wheat").
        mean_ndvi     : Mean NDVI over the target field (optional).
        soil_moisture : Volumetric water content % (optional).
        temperature   : Ambient temperature °C (optional).
        humidity      : Relative humidity % (optional).
        crop_height   : Observed crop height cm (optional).
        N, P, K       : Soil nitrogen / phosphorus / potassium mg/kg (optional).

        Returns
        -------
        YieldPrediction
            Structured result with all components.
        """
        print(f"\n[Predict] region={region!r}  crop={crop!r}  "
              f"ndvi={mean_ndvi}")

        # ── 1. Baseline lookup ───────────────────────────────────────────────
        baseline_yield, baseline_exact = self._lookup_baseline(region, crop)
        print(f"  Baseline yield : {baseline_yield} t/ha  "
              f"(exact_match={baseline_exact})")

        # ── 2. NDVI → health_index ───────────────────────────────────────────
        if mean_ndvi is not None:
            health_index = compute_health_index(mean_ndvi)
        else:
            # No NDVI → assume moderate health (conservative)
            health_index = 0.50
            print("  [INFO] No NDVI provided. Assuming health_index = 0.50")
        print(f"  Health index   : {health_index}")

        # ── 3. Sensor adjustments ────────────────────────────────────────────
        stress_factor = compute_stress_factor(
            crop=crop,
            soil_moisture=soil_moisture,
            crop_height=crop_height,
            N=N, P=P, K=K,
        )
        weather_factor = compute_weather_factor(
            temperature=temperature,
            humidity=humidity,
        )
        print(f"  Stress factor  : {stress_factor}")
        print(f"  Weather factor : {weather_factor}")

        # ── 4. Final yield formula ───────────────────────────────────────────
        #   health_adjustment maps health_index from [0,1] → [0.60, 1.20]
        health_adjustment = HEALTH_BASELINE + health_index * HEALTH_SCALE_RANGE
        expected_yield = (
            baseline_yield
            * health_adjustment
            * stress_factor
            * weather_factor
        )
        expected_yield = round(max(expected_yield, 0.0), 4)
        print(f"  health_adj     : {health_adjustment:.4f}")
        print(f"  Expected yield : {expected_yield} t/ha")

        # ── 5. Confidence score ──────────────────────────────────────────────
        sensor_inputs = dict(
            soil_moisture=soil_moisture, temperature=temperature,
            humidity=humidity, crop_height=crop_height,
            N=N, P=P, K=K,
        )
        confidence_score = self._compute_confidence(
            mean_ndvi, sensor_inputs, baseline_exact,
            stress_factor, health_index,
        )
        print(f"  Confidence     : {confidence_score}")

        return YieldPrediction(
            expected_yield_tph = expected_yield,
            baseline_yield     = baseline_yield,
            health_index       = health_index,
            stress_factor      = stress_factor,
            weather_factor     = weather_factor,
            confidence_score   = confidence_score,
        )
