"""
services/ndvi_service.py — Yield Prediction Engine
====================================================
Converts a raw mean NDVI value into a normalised health_index (0.0–1.0)
using a linear mapping anchored to agronomic thresholds defined in config.py.

Concept reused from sentinel api testing/test_sentinel_ndvi.py
(NDVI computation logic).  We do NOT duplicate the satellite fetch code;
we only consume the scalar mean_ndvi value that would come from that pipeline.
"""

from config import (
    NDVI_MIN_CLAMP,
    NDVI_MAX_CLAMP,
    NDVI_LOW_BOUND,
    NDVI_HIGH_BOUND,
)


def compute_health_index(mean_ndvi: float) -> float:
    """
    Convert a mean NDVI scalar into a health_index in the range [0.0, 1.0].

    Mapping logic
    -------------
    1. Clamp the raw NDVI to [NDVI_MIN_CLAMP, NDVI_MAX_CLAMP] to
       remove artefacts caused by water bodies or cloud shadows.
    2. Linearly rescale to [0, 1] using [NDVI_LOW_BOUND, NDVI_HIGH_BOUND]
       as the agronomic bracketing:
           health_index = (ndvi - LOW_BOUND) / (HIGH_BOUND - LOW_BOUND)
    3. Clip the result to [0.0, 1.0] to handle edge cases.

    Parameters
    ----------
    mean_ndvi : float
        Mean NDVI over the target field (typically -1 to +1).

    Returns
    -------
    float
        health_index in [0.0, 1.0].
    """
    # Step 1 — clamp to valid remote-sensing range
    ndvi_clamped = max(NDVI_MIN_CLAMP, min(mean_ndvi, NDVI_MAX_CLAMP))

    # Step 2 — linear rescale
    span = NDVI_HIGH_BOUND - NDVI_LOW_BOUND                     # denominator
    if span == 0:
        # Degenerate config: return 0.5 as neutral fallback
        return 0.5

    health_index = (ndvi_clamped - NDVI_LOW_BOUND) / span

    # Step 3 — clip to [0, 1]
    health_index = max(0.0, min(health_index, 1.0))

    return round(health_index, 4)


# ── Manual sanity check (run this file directly to inspect) ──────────────────
if __name__ == "__main__":
    test_cases = [
        (-0.5, "Water / cloud artefact"),
        ( 0.0, "Bare soil — no vegetation"),
        ( 0.2, "Very sparse / stressed"),
        ( 0.4, "Moderate vegetation"),
        ( 0.6, "Healthy vegetation"),
        ( 0.8, "Dense, healthy crop"),
        ( 0.9, "Peak greenness"),
        ( 1.0, "Theoretical maximum"),
    ]
    print(f"{'NDVI':>8}  {'Health Index':>14}  Description")
    print("─" * 50)
    for ndvi, desc in test_cases:
        hi = compute_health_index(ndvi)
        print(f"{ndvi:>8.2f}  {hi:>14.4f}  {desc}")
