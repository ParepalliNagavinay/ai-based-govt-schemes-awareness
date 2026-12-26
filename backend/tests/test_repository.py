import importlib.util
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

@unittest.skipUnless(importlib.util.find_spec("sqlalchemy"), "SQLAlchemy is optional")
class RepositoryTests(unittest.TestCase):
    def test_seed_and_update(self):
        from backend.app.database import sqlalchemy_store as store
        with tempfile.TemporaryDirectory() as directory:
            url = "sqlite:///" + (Path(directory) / "repository.sqlite3").as_posix()
            with patch.dict(os.environ, {"DATABASE_URL": url}):
                try:
                    self.assertEqual(store.initialize_store()["inserted"], 40)
                    self.assertEqual(store.initialize_store()["existing"], 40)
                    record = store.list_schemes()[0]
                    store.update_record(record["slug"], {"data": {"eligibility": [
                        {"field": "age", "operator": "gte", "value": 60,
                         "label": "Test condition", "source": "Test reference"}]}})
                    self.assertEqual(store.list_schemes()[0]["eligibility"][0]["value"], 60)
                finally:
                    store.engine().dispose()
                    store.engine.cache_clear()
