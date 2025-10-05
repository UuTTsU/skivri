# notes/views.py
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import action
from django.conf import settings
from pathlib import Path
import os

from . import utils
import logging

logger = logging.getLogger(__name__)


class GraphAPIView(APIView):
    """
    GET -> returns the current graph (JSON).
    Force rebuild by passing ?force=1
    """

    def get(self, request):
        force = request.query_params.get("force") == "1"
        graph = utils.build_graph(force_rebuild=force)
        return Response(graph)


class NoteViewSet(viewsets.ViewSet):
    """
    A simple ViewSet to operate on notes in the vault.
    - list: lists note titles
    - retrieve: gets file content by title
    - create: create a note with title and content
    - update: update note content
    - destroy: delete note
    """

    def list(self, request):
        files = utils.list_note_files()
        titles = [utils.note_title_from_filename(p) for p in files]
        return Response(titles)

    def retrieve(self, request, pk=None):
        # pk is the title (raw). We will assume client uses the real title; convert using slug rules.
        title = pk
        try:
            content = utils.read_note(title)
        except FileNotFoundError:
            return Response({"detail": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response({"title": title, "content": content})

    def create(self, request):
        title = request.data.get("title")
        content = request.data.get("content", "")
        if not title:
            return Response({"detail": "Title required"}, status=status.HTTP_400_BAD_REQUEST)
        utils.write_note(title, content)
        utils.invalidate_graph_cache()
        # Rebuild quickly
        graph = utils.build_graph(force_rebuild=True)
        return Response({"created": True, "title": title, "graph_nodes": len(graph)}, status=status.HTTP_201_CREATED)

    def update(self, request, pk=None):
        title = pk
        content = request.data.get("content", "")
        try:
            utils.write_note(title, content)
            utils.invalidate_graph_cache()
            graph = utils.build_graph(force_rebuild=True)
            return Response({"updated": True, "graph_nodes": len(graph)})
        except Exception as e:
            logger.exception("Failed to update note %s: %s", title, e)
            return Response({"detail": "Failed"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def destroy(self, request, pk=None):
        title = pk
        try:
            utils.delete_note(title)
            utils.invalidate_graph_cache()
            graph = utils.build_graph(force_rebuild=True)
            return Response({"deleted": True, "graph_nodes": len(graph)})
        except Exception as e:
            logger.exception("Failed to delete note %s: %s", title, e)
            return Response({"detail": "Failed"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
