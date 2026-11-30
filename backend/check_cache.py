import sqlite3
conn = sqlite3.connect('genome_vault.db')
cur = conn.cursor()
cur.execute("SELECT cache_key, length(response_json), fetched_at FROM api_cache WHERE cache_key LIKE '%alzheimer%' OR cache_key LIKE '%breast%' OR cache_key LIKE '%parkinson%' OR cache_key LIKE '%diabetes%'")
rows = cur.fetchall()
for r in rows:
    print(f"{str(r[0])[:60]:<62}  {r[1]:>8} bytes  {r[2]}")
print("Found:", len(rows), "matching entries")
conn.close()
