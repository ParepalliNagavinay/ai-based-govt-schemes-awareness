"""Inspect or explicitly add image_url to the database used by SchemeSaathi."""
import argparse
import os
import sqlite3
from contextlib import closing

from backend.app.database.seed_schemes import DB


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Add the nullable image_url column if missing")
    args = parser.parse_args()
    if os.getenv("DATABASE_URL"):
        from sqlalchemy import inspect, text
        from backend.app.database.sqlalchemy_store import engine
        db = engine()
        exists = "image_url" in {c["name"] for c in inspect(db).get_columns("schemes")}
        if not exists and args.apply:
            with db.begin() as connection:
                connection.execute(text("ALTER TABLE schemes ADD COLUMN image_url TEXT"))
    else:
        if not DB.exists():
            raise SystemExit("Local scheme database does not exist.")
        with closing(sqlite3.connect(f"file:{DB.as_posix()}?mode=ro", uri=True)) as db:
            columns = {r[1] for r in db.execute("PRAGMA table_info(schemes)")}
        if not columns:
            raise SystemExit("The schemes table does not exist.")
        exists = "image_url" in columns
        if not exists and args.apply:
            with closing(sqlite3.connect(DB)) as db, db:
                db.execute("ALTER TABLE schemes ADD COLUMN image_url TEXT")
    print("image_url already exists." if exists else
          "image_url added." if args.apply else "image_url is missing. Run with --apply after reviewing mappings.")


if __name__ == "__main__":
    main()
