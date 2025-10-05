// src/api.js
const API_BASE = "http://localhost:5000/api"; // change to your real backend URL

// ----- Notes -----
export async function getNotes() {
    const res = await fetch(`${API_BASE}/notes/`);
    return res.json(); // returns array of notes [{title, content}]
}

export async function createNote({ title, content }) {
    const res = await fetch(`${API_BASE}/notes/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
    });
    return res.json();
}

export async function getNoteContent(title) {
    const res = await fetch(`${API_BASE}/notes/${encodeURIComponent(title)}/`);
    return res.json();
}

export async function updateNote(title, content) {
    const res = await fetch(`${API_BASE}/notes/${encodeURIComponent(title)}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
    });
    return res.json();
}

export async function deleteNote(title) {
    const res = await fetch(`${API_BASE}/notes/${encodeURIComponent(title)}/`, {
        method: "DELETE",
    });
    return res.json();
}

// ----- Graph -----
export async function getGraph(force = false) {
    const res = await fetch(`${API_BASE}/notes/graph/${force ? "?force=1" : ""}`);
    return res.json(); // returns graph JSON {nodes, edges}
}
