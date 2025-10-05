# notes/vault_utils.py
import os
import re
import json
import threading
from pathlib import Path
from django.utils.text import slugify
import logging

logger = logging.getLogger(__name__)

# Configure your vault path here or load from settings
from django.conf import settings
VAULT_PATH = getattr(settings, "VAULT_PATH", Path(settings.BASE_DIR) / "vault")
GRAPH_CACHE_PATH = getattr(settings, "GRAPH_CACHE_PATH", Path(settings.BASE_DIR) / "graph.json")

# Regex that captures text inside [[...]].
# It will also allow alias syntax like [[Target|alias]] and capture only the target part before the |.
LINK_RE = re.compile(r'\[\[([^\]\|]+)(?:\|[^\]]+)?\]\]')

_lock = threading.Lock()
_graph_cache = None  # in-memory graph cache

def ensure_vault_exists():
    VAULT_PATH.mkdir(parents=True, exist_ok=True)
    logger.debug("Ensured vault path exists: %s", VAULT_PATH)

def list_note_files():
    ensure_vault_exists()
    return [p for p in VAULT_PATH.iterdir() if p.suffix.lower() == ".md" and p.is_file()]

def note_title_from_filename(filename: Path) -> str:
    return filename.stem

def filename_from_title(title: str) -> str:
    # create a safe filename; use slugify but preserve spaces by default vs slug? slug is safer
    safe = slugify(title, allow_unicode=True)
    if not safe:
        safe = "untitled"
    return f"{safe}.md"

def read_note(title: str) -> str:
    path = VAULT_PATH / filename_from_title(title)
    if not path.exists():
        raise FileNotFoundError(f"No note found for title: {title}")
    return path.read_text(encoding="utf-8")

def write_note(title: str, content: str) -> str:
    ensure_vault_exists()
    path = VAULT_PATH / filename_from_title(title)
    path.write_text(content, encoding="utf-8")
    logger.info("Wrote note: %s", path)
    return str(path)

def delete_note(title: str):
    path = VAULT_PATH / filename_from_title(title)
    if path.exists():
        path.unlink()
        logger.info("Deleted note: %s", path)

def extract_links_from_text(text: str):
    """Return a list of link targets (note titles) found in text."""
    return [m.group(1).strip() for m in LINK_RE.finditer(text)]

def build_graph(force_rebuild: bool = False):
    """Parse all notes and return a graph dict: {title: [linked_titles,...], ...}"""
    global _graph_cache
    with _lock:
        if _graph_cache is not None and not force_rebuild:
            return _graph_cache

        ensure_vault_exists()
        graph = {}
        files = list_note_files()
        # Build basic map from filename stem -> existing note title
        existing_titles = {note_title_from_filename(p): p for p in files}

        # First pass: read files and extract outgoing links
        for p in files:
            title = note_title_from_filename(p)
            try:
                text = p.read_text(encoding="utf-8")
            except Exception as e:
                logger.exception("Failed to read %s: %s", p, e)
                text = ""
            links = extract_links_from_text(text)
            # Normalize (we will match as slug-derived titles)
            normalized_links = []
            for l in links:
                normalized_links.append(l)  # keep raw; resolution to file is via slug mapping
            graph[title] = normalized_links

        # Ensure nodes exist for mentioned-but-not-yet-files (create them as empty nodes in graph)
        for title, links in list(graph.items()):
            for linked in links:
                target_filename = filename_from_title(linked)
                target_title = Path(target_filename).stem
                if target_title not in graph:
                    graph[target_title] = []

        # Cache and persist
        _graph_cache = graph
        try:
            GRAPH_CACHE_PATH.write_text(json.dumps(graph, indent=2, ensure_ascii=False), encoding="utf-8")
        except Exception:
            logger.exception("Could not write graph cache to %s", GRAPH_CACHE_PATH)

        logger.info("Graph built. nodes=%d", len(graph))
        return graph

def invalidate_graph_cache():
    global _graph_cache
    with _lock:
        _graph_cache = None

def get_graph():
    return build_graph()
