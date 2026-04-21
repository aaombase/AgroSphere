"""
models/yield_model.py — Yield Prediction Engine
=================================================
Defines the structured output model for a yield prediction.
Using a dataclass for type safety and clean serialisation.
"""

from dataclasses import dataclass, asdict


@dataclass
class YieldPrediction:
    """
    Immutable result returned by YieldCalculator.predict().

    Attributes
    ----------
    expected_yield_tph : float
        Final predicted crop yield (tonnes per hectare).
    baseline_yield : float
        Reference yield for the region/crop from historical CSV data.
    health_index : float
        Vegetation health score derived from NDVI (0.0 = bare soil, 1.0 = peak green).
    stress_factor : float
        Combined sensor-based stress multiplier (1.0 = no stress, 0.0 = total loss).
    weather_factor : float
        Weather-based adjustment multiplier derived from temperature and humidity.
    confidence_score : float
        Reliability of the prediction (0.0–1.0), based on data completeness.
    """

    expected_yield_tph : float
    baseline_yield     : float
    health_index       : float
    stress_factor      : float
    weather_factor     : float
    confidence_score   : float

    def to_dict(self) -> dict:
        """Return a plain Python dictionary (JSON-serialisable)."""
        return {k: round(v, 4) for k, v in asdict(self).items()}

    def __str__(self) -> str:
        lines = [
            "┌─────────────────────────────────────────┐",
            "│        Yield Prediction Result           │",
            "├─────────────────────────────────────────┤",
            f"│  Expected Yield   : {self.expected_yield_tph:>8.3f} t/ha       │",
            f"│  Baseline Yield   : {self.baseline_yield:>8.3f} t/ha       │",
            f"│  Health Index     : {self.health_index:>8.3f}             │",
            f"│  Stress Factor    : {self.stress_factor:>8.3f}             │",
            f"│  Weather Factor   : {self.weather_factor:>8.3f}             │",
            f"│  Confidence Score : {self.confidence_score:>8.3f}             │",
            "└─────────────────────────────────────────┘",
        ]
        return "\n".join(lines)
