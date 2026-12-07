"""Convert the included Keras 2 H5 to TensorFlow.js Layers format.

Maintenance-only: pip install h5py numpy tensorflow-cpu==2.16.2 tf-keras==2.16.0
No Python is needed to run VSign. Keep the full original class map; the UI exposes A–F and 0–9.
"""
import json
import sqlite3
from pathlib import Path
import hashlib
import h5py
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "model-original"
OUT = ROOT / "public" / "ai" / "cnn"
OUT.mkdir(parents=True, exist_ok=True)

with h5py.File(SOURCE / "cnn_model_keras2.h5", "r") as h:
    config = json.loads(h.attrs["model_config"])
    specs, chunks = [], []
    for layer in config["config"]["layers"]:
        name = layer["config"]["name"]
        if layer["class_name"] not in ("Conv2D", "Dense"):
            continue
        group = h["model_weights"][name][name]
        for kind in ("kernel", "bias"):
            a = np.asarray(group[kind + ":0"], dtype="<f4")
            specs.append({"name": f"{name}/{kind}", "shape": list(a.shape), "dtype": "float32"})
            chunks.append(a.tobytes(order="C"))
    artifact = {"format": "layers-model", "generatedBy": "VSign Keras 2 export", "convertedBy": "scripts/export_legacy_model.py",
                "modelTopology": {"keras_version": "2.2.4", "backend": "tensorflow", "model_config": config},
                "weightsManifest": [{"paths": ["weights.bin"], "weights": specs}]}
    (OUT / "weights.bin").write_bytes(b"".join(chunks))
    (OUT / "model.json").write_text(json.dumps(artifact, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

with sqlite3.connect(f"file:{SOURCE/'gesture_db.db'}?mode=ro", uri=True) as db:
    names = db.execute("select * from gesture order by 1").fetchall()
assert [r[0] for r in names] == list(range(44)), names
(OUT / "labels.json").write_text(json.dumps([r[1] for r in names], ensure_ascii=False), encoding="utf-8")
print("Exported", len(specs), "weights;", len(names), "labels; source SHA256", hashlib.sha256((SOURCE/"cnn_model_keras2.h5").read_bytes()).hexdigest())

# Verify actual probability parity against original model, using deterministic
# input patterns in the original 0…255 intensity convention.
if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(SOURCE))
    from model_loader import load_cnn_model
    model, method = load_cnn_model(SOURCE/"cnn_model_keras2.h5")
    y, x = np.indices((50, 50))
    samples = np.stack([np.zeros((50, 50)), (((x - 25)**2+(y - 25)**2) < 180)*255,
                        ((x % 8 < 4) & (y > 5) & (y < 43))*255,
                        np.random.default_rng(42).integers(0, 256, (50, 50))]).astype(np.float32)
    preds = np.asarray(model(samples[..., None], training=False))
    fixture = {"inputs": samples.astype(int).reshape(4, -1).tolist(), "probabilities": preds.tolist(), "source": method}
    (ROOT/"scripts"/"cnn-parity.json").write_text(json.dumps(fixture, separators=(",", ":")), encoding="utf-8")
    print("Parity fixture: ", preds.argmax(1).tolist(), preds.max(1).tolist())
