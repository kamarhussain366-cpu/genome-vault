import os
import sqlite3
import datetime
import json
import asyncio
from typing import Optional, Any, List, Dict
from config import settings

DB_FILE = "genome_vault.db"

def _get_connection():
    conn = sqlite3.connect(DB_FILE, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def _sync_init_db():
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS api_cache (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cache_key TEXT UNIQUE NOT NULL,
        response_json TEXT NOT NULL,
        fetched_at TEXT NOT NULL,
        created_at TEXT NOT NULL
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS provenance_records (
        report_hash TEXT PRIMARY KEY,
        disease_name TEXT NOT NULL,
        source_ids_json TEXT NOT NULL,
        payload_snapshot_json TEXT NOT NULL,
        tx_hash TEXT,
        network TEXT DEFAULT 'Polygon Amoy (Chain 80002)',
        attestor_address TEXT,
        is_anchored INTEGER DEFAULT 0,
        created_at TEXT NOT NULL
    );
    """)
    conn.commit()
    conn.close()

async def init_db():
    """Initializes SQLite tables."""
    await asyncio.to_thread(_sync_init_db)

async def get_db():
    """FastAPI dependency for database connection."""
    conn = _get_connection()
    try:
        yield conn
    finally:
        conn.close()

# ----------------- API Cache Helpers -----------------
def _sync_get_cached_response(cache_key: str) -> Optional[dict]:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT response_json, fetched_at FROM api_cache WHERE cache_key = ?", (cache_key,))
    row = cursor.fetchone()
    conn.close()
    if row:
        try:
            data = json.loads(row["response_json"])
            if isinstance(data, dict) and "cached_at" not in data:
                data["cached_at"] = row["fetched_at"]
            return data
        except Exception:
            return None
    return None

async def get_cached_response(cache_key: str) -> Optional[dict]:
    return await asyncio.to_thread(_sync_get_cached_response, cache_key)

def _sync_set_cached_response(cache_key: str, data: Any):
    conn = _get_connection()
    cursor = conn.cursor()
    now_str = datetime.datetime.utcnow().isoformat() + "Z"
    json_str = json.dumps(data)
    cursor.execute("""
    INSERT INTO api_cache (cache_key, response_json, fetched_at, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(cache_key) DO UPDATE SET
        response_json = excluded.response_json,
        fetched_at = excluded.fetched_at;
    """, (cache_key, json_str, now_str, now_str))
    conn.commit()
    conn.close()

async def set_cached_response(cache_key: str, data: Any):
    await asyncio.to_thread(_sync_set_cached_response, cache_key, data)

# ----------------- Provenance Records Helpers -----------------
def _sync_save_provenance_record(
    report_hash: str,
    disease_name: str,
    source_ids: List[str],
    payload_snapshot: Dict[str, Any],
    tx_hash: Optional[str] = None,
    attestor_address: Optional[str] = None,
    is_anchored: bool = False
):
    conn = _get_connection()
    cursor = conn.cursor()
    now_str = datetime.datetime.utcnow().isoformat() + "Z"
    cursor.execute("""
    INSERT INTO provenance_records (
        report_hash, disease_name, source_ids_json, payload_snapshot_json,
        tx_hash, network, attestor_address, is_anchored, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(report_hash) DO UPDATE SET
        tx_hash = COALESCE(excluded.tx_hash, provenance_records.tx_hash),
        attestor_address = COALESCE(excluded.attestor_address, provenance_records.attestor_address),
        is_anchored = CASE WHEN excluded.is_anchored = 1 THEN 1 ELSE provenance_records.is_anchored END;
    """, (
        report_hash,
        disease_name,
        json.dumps(source_ids),
        json.dumps(payload_snapshot),
        tx_hash,
        "Polygon Amoy (Chain 80002)",
        attestor_address,
        1 if is_anchored else 0,
        now_str
    ))
    conn.commit()
    conn.close()

async def save_provenance_record(
    report_hash: str,
    disease_name: str,
    source_ids: List[str],
    payload_snapshot: Dict[str, Any],
    tx_hash: Optional[str] = None,
    attestor_address: Optional[str] = None,
    is_anchored: bool = False
):
    await asyncio.to_thread(
        _sync_save_provenance_record,
        report_hash, disease_name, source_ids, payload_snapshot, tx_hash, attestor_address, is_anchored
    )

def _sync_get_provenance_record(report_hash: str) -> Optional[dict]:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT report_hash, disease_name, source_ids_json, payload_snapshot_json,
           tx_hash, network, attestor_address, is_anchored, created_at
    FROM provenance_records
    WHERE report_hash = ?
    """, (report_hash,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return {
            "report_hash": row["report_hash"],
            "disease_name": row["disease_name"],
            "source_ids": json.loads(row["source_ids_json"]),
            "payload_snapshot": json.loads(row["payload_snapshot_json"]),
            "tx_hash": row["tx_hash"],
            "network": row["network"],
            "attestor_address": row["attestor_address"],
            "is_anchored": bool(row["is_anchored"]),
            "created_at": row["created_at"]
        }
    return None

async def get_provenance_record(report_hash: str) -> Optional[dict]:
    return await asyncio.to_thread(_sync_get_provenance_record, report_hash)
