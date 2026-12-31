"""One-off deliveries use a temporary connection and an in-process fake transport."""
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import parse_qs

from app.telegram import Telegram, TelegramError
from send_telegram import send_one


class SendOneTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.calls = []

        def http(url, data, headers, timeout):
            self.calls.append((url.rsplit("/", 1)[1], data))
            return {"ok": True, "result": {"message_id": 17}}

        self.client = Telegram(self.root, http=http)
        self.client._save({"chat_id": 42, "token": "test"})

    def test_text(self):
        self.assertEqual(send_one(self.client, text="Hello & hi"), 17)
        method, data = self.calls.pop()
        self.assertEqual(method, "sendMessage")
        self.assertEqual(parse_qs(data.decode()), {"chat_id": ["42"], "text": ["Hello & hi"]})

    def test_video_and_document(self):
        for name, method, mime in (("clip.MP4", "sendVideo", b"video/mp4"),
                                   ("brief.pdf", "sendDocument", b"application/octet-stream")):
            with self.subTest(name=name):
                file = self.root / name
                file.write_bytes(b"fixture bytes")
                self.assertEqual(send_one(self.client, file=file), 17)
                actual_method, body = self.calls.pop()
                self.assertEqual(actual_method, method)
                self.assertIn(b"Content-Type: " + mime, body)
                self.assertIn(b"fixture bytes", body)
                self.assertIn(b'name="chat_id"\r\n\r\n42', body)

    def test_invalid_input_and_unlinked_chat_do_not_send(self):
        with self.assertRaises(TelegramError):
            send_one(self.client, file=self.root / "missing.pdf")
        with self.assertRaises(TelegramError):
            send_one(self.client, text=" ")
        self.client.disconnect()
        with self.assertRaises(TelegramError):
            send_one(self.client, text="Hello")
        self.assertFalse(self.calls)
