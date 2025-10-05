# notes/management/commands/watch_vault.py
from django.core.management.base import BaseCommand
import time
import logging
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
from ... import vault_utils

logger = logging.getLogger(__name__)

class VaultEventHandler(FileSystemEventHandler):
    def on_any_event(self, event):
        # Filter only for .md files
        if not event.src_path.endswith(".md"):
            return
        logger.info("Vault change detected: %s %s", event.event_type, event.src_path)
        # Invalidate and rebuild graph
        vault_utils.invalidate_graph_cache()
        vault_utils.build_graph(force_rebuild=True)

class Command(BaseCommand):
    help = "Watch the vault directory and rebuild graph on changes."

    def handle(self, *args, **options):
        vault_utils.ensure_vault_exists()
        path = str(vault_utils.VAULT_PATH)
        event_handler = VaultEventHandler()
        observer = Observer()
        observer.schedule(event_handler, path, recursive=False)
        observer.start()
        logger.info("Started watching vault: %s", path)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            observer.stop()
        observer.join()
