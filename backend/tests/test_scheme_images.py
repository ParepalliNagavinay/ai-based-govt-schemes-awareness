import io
import unittest
from unittest.mock import patch, MagicMock

from fastapi import HTTPException
from PIL import Image

from backend.app import scheme_images as images


def sample_png():
    buffer = io.BytesIO()
    Image.new("RGB", (16, 16), "blue").save(buffer, "PNG")
    return buffer.getvalue()


class SchemeImageTests(unittest.TestCase):
    def test_validates_image_and_path(self):
        self.assertEqual(images.image_format(sample_png()), ("png", "image/png"))
        with self.assertRaises(HTTPException):
            images.image_format(b"not an image")
        with self.assertRaises(HTTPException):
            images.image_format(b"x" * (images.MAX_BYTES + 1))
        self.assertEqual(images.image_prefix({"state": "Telangana", "slug": "ts-test"}), "telangana/ts-test/")
        with self.assertRaises(HTTPException):
            images.image_prefix({"state": "Telangana", "slug": "../other"})

    @patch.object(images, "set_image_url")
    @patch.object(images.urllib.request, "urlopen")
    @patch.object(images, "storage_request")
    @patch.object(images, "database_record")
    @patch.object(images, "supabase_url", return_value="https://example.supabase.co")
    def test_upload_links_only_after_public_check(self, url, record, storage, open_url, save):
        record.return_value = {"id": 5, "state": "Telangana", "slug": "ts-test"}
        open_url.return_value.__enter__.return_value.status = 200
        result = images.upload_image(5, sample_png(), "test-token")
        self.assertTrue(result["image_url"].startswith("https://example.supabase.co/storage/v1/object/public/scheme-assets/telangana/ts-test/"))
        storage.assert_called_once()
        save.assert_called_once_with(5, result["image_url"])

    @patch.object(images, "set_image_url")
    @patch.object(images.urllib.request, "urlopen", side_effect=OSError("not public"))
    @patch.object(images, "storage_request")
    @patch.object(images, "database_record")
    @patch.object(images, "supabase_url", return_value="https://example.supabase.co")
    def test_private_upload_is_cleaned_up(self, url, record, storage, open_url, save):
        record.return_value = {"id": 5, "state": "Telangana", "slug": "ts-test"}
        with self.assertRaises(HTTPException):
            images.upload_image(5, sample_png(), "test-token")
        self.assertEqual(storage.call_args_list[-1].args[0], "DELETE")
        save.assert_not_called()

    @patch.object(images, "set_image_url")
    @patch.object(images, "storage_request")
    @patch.object(images, "database_record")
    @patch.object(images, "supabase_url", return_value="https://example.supabase.co")
    def test_remove_never_deletes_external_object(self, url, record, storage, save):
        record.return_value = {"id": 5, "state": "Telangana", "slug": "ts-test",
                               "image_url": "https://elsewhere.example/image.png"}
        images.remove_image(5, "test-token")
        save.assert_called_once_with(5, None)
        storage.assert_not_called()
