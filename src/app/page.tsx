"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleFile = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const uploadHandler = async () => {
    if (!file) return alert("Upload a receipt first!");

    setLoading(true);
    const formData = new FormData();
    formData.append("receipt", file);

const response = await fetch("/api/parse-receipt", {
  method: "POST",
  body: formData,
});


    const data = await response.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Receipt Scanner</h1>

      <div
        className={styles.dropzone}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {preview ? (
          <img src={preview} className={styles.preview} alt="Receipt Preview" />
        ) : (
          <p>Drag & Drop receipt here<br />or click below</p>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        className={styles.fileInput}
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      <button className={styles.button} onClick={uploadHandler}>
        {loading ? "Scanning…" : "Scan Receipt"}
      </button>

      {result && (
        <div className={styles.resultBox}>
          <h3>Extracted Data</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
