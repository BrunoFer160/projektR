import sqlite3
import os

DATA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), '..', 'data')

def read_all_databases():
    """Vraća sve retke iz svih baza (spaja ih u jednu listu)."""
    readings = []
    for fname in os.listdir(DATA_PATH):
        if fname.endswith('.db'):
            soba_name = fname.replace('.db', '')
            db_path = os.path.join(DATA_PATH, fname)
            conn = sqlite3.connect(db_path)
            cur = conn.cursor()
            cur.execute("SELECT vrijeme, zid_unutra, zid_vani, radijator, zrak_kod_radijatora, zrak_temp, vlaga FROM mjerenje")
            for row in cur.fetchall():
                readings.append({
                    "soba": soba_name,
                    "vrijeme": row[0],
                    "zid_unutra": row[1],
                    "zid_vani": row[2],
                    "radijator": row[3],
                    "zrak_kod_radijatora": row[4],
                    "zrak_temp": row[5],
                    "vlaga": row[6]
                })
            conn.close()
    return readings