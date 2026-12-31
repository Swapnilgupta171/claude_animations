"""Send one requested text or file to the owner's linked Content OS chat."""
import argparse
import sys
from pathlib import Path

from app.telegram import LIMIT, TEXT_MAX, Telegram, TelegramError


def send_one(client, *, text=None, file=None):
    connection = client._load()
    if not connection.get("token") or not connection.get("chat_id"):
        raise TelegramError("Link the bot in Content OS > Tonight > Send to my phone.")
    fields = {"chat_id": connection["chat_id"]}
    if file is None:
        if not text or not text.strip() or len(text) > TEXT_MAX:
            raise TelegramError(f"Supply a message of 1 to {TEXT_MAX} characters.")
        result = client._call("sendMessage", {**fields, "text": text})
    else:
        if not file.is_file():
            raise TelegramError(f"File not found: {file}")
        size = file.stat().st_size
        if size == 0 or size > LIMIT:
            raise TelegramError(f"Choose a non-empty file up to {LIMIT // 2**20} MiB.")
        if file.suffix.lower() == ".mp4":
            result = client._send_file("sendVideo", "video", file, {**fields, "supports_streaming": "true"})
        else:
            result = client._send_file("sendDocument", "document", file, fields)
    if not isinstance(result, dict) or "message_id" not in result:
        raise TelegramError("No message ID received. Check the chat before retrying.")
    return result["message_id"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    item = parser.add_mutually_exclusive_group(required=True)
    item.add_argument("--text", help="message to send")
    item.add_argument("--file", type=Path, help="file to send, up to 49 MiB")
    args = parser.parse_args()
    client = Telegram(Path(__file__).resolve().parent / "data")
    try:
        message_id = send_one(client, text=args.text, file=args.file)
    except TelegramError as exc:
        parser.exit(1, f"{exc}\n")
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Delivery unconfirmed ({type(exc).__name__}). Check the chat before retrying.\n")
    print(f"Sent. Telegram message ID {message_id}")


if __name__ == "__main__":
    sys.exit(main())
