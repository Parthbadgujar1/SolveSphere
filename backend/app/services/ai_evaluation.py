import csv
import os
import time
from typing import Dict, List
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix

from app.services.ai_service import classify_text, predict_priority
from app.services.embedding_service import EmbeddingService

# Real, reviewer-approved labelled dataset (backend/dataset/challenge_classification.csv).
_DATASET_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "dataset")
DATASET_PATH = os.path.join(_DATASET_DIR, "challenge_classification.csv")


def load_dataset() -> List[Dict]:
    """Loads the labelled evaluation dataset. Raises if the file is missing so a
    broken dataset can never silently report fake metrics."""
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(
            f"Evaluation dataset not found at {DATASET_PATH}. Refusing to report AI metrics."
        )
    with open(DATASET_PATH, encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        rows = []
        for row in reader:
            row = {k.strip(): (v.strip() if v else "") for k, v in row.items()}
            if not (row.get("title") and row.get("description")):
                continue
            rows.append(row)
    return rows


class AIEvaluator:
    """Measures the live classifier (classify_text/predict_priority) against the
    reviewer-approved labelled dataset and reports the ACTUAL scores obtained."""

    @classmethod
    def evaluate_benchmark(cls) -> Dict:
        rows = load_dataset()
        if not rows:
            raise ValueError("Evaluation dataset is empty. Refusing to report AI metrics.")

        y_true_dom = [r["expected_domain"].strip() for r in rows]
        y_true_pri = [r["expected_priority"].strip() for r in rows]
        y_pred_dom = []
        y_pred_pri = []
        fallback_count = 0
        latency_ms_total = 0.0

        for r in rows:
            t0 = time.time()
            _, flag = EmbeddingService.generate_embedding(f"{r['title']} {r['description']}")
            latency_ms_total += (time.time() - t0) * 1000.0
            if flag == "DETERMINISTIC_FALLBACK":
                fallback_count += 1

            dom, _, _ = classify_text(r["title"], r["description"])
            y_pred_dom.append(dom)
            y_pred_pri.append(predict_priority(r["title"], r["description"]))

        n = len(rows)
        acc_dom = float(accuracy_score(y_true_dom, y_pred_dom))
        acc_pri = float(accuracy_score(y_true_pri, y_pred_pri))
        precision, recall, f1, _ = precision_recall_fscore_support(
            y_true_dom, y_pred_dom, average="weighted", zero_division=0
        )
        labels = sorted(set(y_true_dom))
        conf = confusion_matrix(y_true_dom, y_pred_dom, labels=labels)
        reviewer_approved = sum(
            1 for r in rows if r.get("reviewer_approved", "").strip().lower() == "true"
        )

        return {
            "dataset": {
                "label": "Real labelled dataset (backend/dataset/challenge_classification.csv)",
                "samples": n,
                "reviewer_approved_samples": reviewer_approved,
                "location": DATASET_PATH,
            },
            "metrics": {
                "classification_accuracy_pct": round(acc_dom * 100, 1),
                "classification_precision": round(float(precision), 2),
                "classification_recall": round(float(recall), 2),
                "classification_f1_score": round(float(f1), 2),
                "priority_accuracy_pct": round(acc_pri * 100, 1),
                "confusion_matrix": {lab: conf[i].tolist() for i, lab in enumerate(labels)},
                "fallback_rate": round(fallback_count / n, 3),
                "avg_embedding_latency_ms": round(latency_ms_total / n, 2) if n else 0.0,
                "embedding_model": EmbeddingService.MODEL_NAME,
                "embedding_model_status": "DETERMINISTIC_FALLBACK" if fallback_count == n else "SENTENCE_TRANSFORMER",
                "embedding_dimensions": EmbeddingService.EMBEDDING_DIM,
                "evaluated_samples_count": n,
            },
            "observability": {
                "prompt_injection_defense": "ENABLED (<UNTRUSTED_CHALLENGE_TEXT> Delimiters)",
                "note": (
                    "Metrics are measured in-process by running the live classifier over the "
                    "reviewer-approved labelled dataset. No hardcoded accuracy claims."
                ),
            },
        }