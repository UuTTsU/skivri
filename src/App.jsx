import React, { useState, useEffect, useRef } from "react";
import CytoscapeComponent from "react-cytoscapejs";
import cytoscape from "cytoscape";
import fcose from "cytoscape-fcose";
import * as api from "./api"; // <-- import your API functions

cytoscape.use(fcose);

export default function App() {
    // -------------------------------
    // STATES
    // -------------------------------
    const [notes, setNotes] = useState([]);
    const [openNotes, setOpenNotes] = useState([]);
    const [activeNote, setActiveNote] = useState({ id: "", title: "", content: "" });
    const [graphNotes, setGraphNotes] = useState({ nodes: [], edges: [] });

    const cyRef = useRef(null);

    const [selectedOrganism, setSelectedOrganism] = useState("Human");
    const [graphOrganism, setGraphOrganism] = useState({ nodes: [], edges: [] });
    const [relatedStudies, setRelatedStudies] = useState([]);
    const [relatedStudiesIndependent, setRelatedStudiesIndependent] = useState([
        { id: 101, title: "Independent Study A", description:"something description of A" },
        { id: 102, title: "Independent Study B", description:"something description of B" },
        { id: 103, title: "Independent Study C", description:"something description of C" },
    ]);

    const [selectedWord, setSelectedWord] = useState(null);
    const [popup, setPopup] = useState({ visible: false, word: null, meaning: "", x: 0, y: 0 });
    const hardcodedWordMeanings = {
        Human: "A member of the species Homo sapiens",
        Mouse: "A small rodent used in research",
        Gene: "A segment of DNA that encodes a trait",
        Protein: "A molecule composed of amino acids",
        Note: "A record of information",
    };
    const chatContainerRef = useRef(null);

    const [messages, setMessages] = useState([
        { role: "system", text: "Ask questions here, responses show up in this area." },
    ]);
    const [input, setInput] = useState("");

    const organismGraphs = {
        Human: {
            nodes: [
                { id: "h1", label: "Human Gene A" },
                { id: "h2", label: "Human Gene B" },
                { id: "h3", label: "Human Protein C" },
            ],
            edges: [{ source: "h1", target: "h2" }, { source: "h2", target: "h3" }],
        },
        Mouse: {
            nodes: [
                { id: "m1", label: "Mouse Gene X" },
                { id: "m2", label: "Mouse Gene Y" },
            ],
            edges: [{ source: "m1", target: "m2" }],
        },
    };

    const relatedStudiesBackend = {
        Human: [
            { id: 1, title: "Study on Human Gene A" },
            { id: 2, title: "Human Protein Interaction Research" },
        ],
        Mouse: [
            { id: 3, title: "Study on Mouse Gene X" },
            { id: 4, title: "Mouse Brain Development" },
        ],
    };

    // -------------------------------
    // FETCH NOTES ON MOUNT
    // -------------------------------
    useEffect(() => {
        const fetchNotes = async () => {
            try {
                const savedNotes = await api.getNotes();
                setNotes(savedNotes);
                setOpenNotes(savedNotes);
                setGraphNotes(buildGraph(savedNotes));
            } catch (err) {
                console.error("Error fetching notes:", err);
            }
        };
        fetchNotes();
    }, []);

    // -------------------------------
    // UPDATE GRAPH WHEN NOTES CHANGE
    // -------------------------------
    useEffect(() => {
        setGraphNotes(buildGraph(notes));
    }, [notes]);

    // -------------------------------
    // BUILD GRAPH FROM NOTES
    // -------------------------------
    function buildGraph(notesList) {
        const nodes = notesList.map((n, idx) => ({
            id: n.title.toLowerCase().replace(/\s+/g, "-"),
            label: n.title,
            x: 100 + idx * 100,
            y: 100 + idx * 50,
        }));

        let edges = [];
        notesList.forEach((note) => {
            const matches = note.content.match(/\[\[(.*?)\]\]/g) || [];
            matches.forEach((m) => {
                const refTitle = m.replace(/\[|\]/g, "").trim();
                const target = notesList.find((n) => n.title === refTitle);
                if (target) {
                    edges.push({
                        source: note.title.toLowerCase().replace(/\s+/g, "-"),
                        target: target.title.toLowerCase().replace(/\s+/g, "-"),
                    });
                }
            });
        });

        return { nodes, edges };
    }

    // -------------------------------
    // CYTOSCAPE NODE CLICK
    // -------------------------------
    const handleCyReady = (cy) => {
        cyRef.current = cy;
        cy.on("tap", "node", async (evt) => {
            const nodeId = evt.target.id();
            const note = notes.find(n => n.title.toLowerCase().replace(/\s+/g, "-") === nodeId);
            if (note) {
                const content = await api.getNoteContent(note.title);
                const latest = { ...note, content: content.content };
                setOpenNotes(prev => {
                    const exists = prev.some(nn => nn.id === latest.title);
                    if (exists) return prev.map(nn => nn.id === latest.title ? latest : nn);
                    return [...prev, latest];
                });
                setActiveNote(latest);
            }
        });
    };

    // -------------------------------
    // OPEN NOTE
    // -------------------------------
    const openNote = async (note) => {
        const content = await api.getNoteContent(note.title);
        const latest = { ...note, content: content.content };
        setActiveNote(latest);
        setOpenNotes(prev => {
            const exists = prev.some(nn => nn.id === note.title);
            if (exists) return prev.map(nn => nn.id === note.title ? latest : nn);
            return [...prev, latest];
        });
    };

    // -------------------------------
    // SAVE NOTE
    // -------------------------------
    const saveNote = async () => {
        if (!activeNote.title.trim()) return;

        const newNote = { ...activeNote };
        const exists = notes.some(n => n.title === newNote.title);

        try {
            if (exists) {
                await api.updateNote(newNote.title, newNote.content);
                setNotes(prev => prev.map(n => n.title === newNote.title ? newNote : n));
            } else {
                await api.createNote({ title: newNote.title, content: newNote.content });
                setNotes(prev => [...prev, newNote]);
            }

            setOpenNotes(prev => {
                const existsOpen = prev.some(n => n.title === newNote.title);
                if (existsOpen) return prev.map(n => n.title === newNote.title ? newNote : n);
                return [...prev, newNote];
            });

            setActiveNote({ id: "", title: "", content: "" });
        } catch (err) {
            console.error("Error saving note:", err);
        }
    };

    // -------------------------------
    // CLOSE NOTE
    // -------------------------------
    const closeNote = async (title) => {
        try {
            await api.deleteNote(title);
            setNotes(prev => prev.filter(n => n.title !== title));
            setOpenNotes(prev => prev.filter(n => n.title !== title));
            if (activeNote.title === title) setActiveNote({ id: "", title: "", content: "" });
        } catch (err) {
            console.error("Error deleting note:", err);
        }
    };

    // -------------------------------
    // CYTOSCAPE ELEMENTS
    // -------------------------------
    const elementsNotes = [
        ...graphNotes.nodes.map((n) => ({
            data: { id: n.id, label: n.label },
            position: { x: n.x, y: n.y },
        })),
        ...graphNotes.edges.map((e, idx) => ({
            data: { id: "e" + idx, source: e.source, target: e.target },
        })),
    ];

    const elementsOrganism = [
        ...graphOrganism.nodes.map((n) => ({ data: { id: n.id, label: n.label } })),
        ...graphOrganism.edges.map((e, idx) => ({ data: { id: "e" + idx, source: e.source, target: e.target } })),
    ];

    // -------------------------------
    // EFFECTS FOR ORGANISM & STUDIES
    // -------------------------------
    useEffect(() => {
        setGraphOrganism(organismGraphs[selectedOrganism]);
        setRelatedStudies(relatedStudiesBackend[selectedOrganism]);
    }, [selectedOrganism]);

    // -------------------------------
    // BACKEND SIMULATION FOR CHAT
    // -------------------------------
    const askBackend = async (query) => {
        return new Promise((resolve) => {
            setTimeout(() => resolve("This is a simulated answer for: " + query), 1000);
        });
    };

    const sendMessage = async () => {
        if (!input.trim()) return;
        setMessages(prev => [...prev, { role: "user", text: input }]);
        const query = input;
        setInput("");
        const answer = await askBackend(query);
        setMessages(prev => [...prev, { role: "assistant", text: answer }]);
    };

    // -------------------------------
    // WORD POPUP
    // -------------------------------
    const handleWordClick = (word, e) => {
        const meaning = hardcodedWordMeanings[word.replace(/[^a-zA-Z]/g, "")] || "No definition found.";
        const wordRect = e.target.getBoundingClientRect();
        const containerRect = chatContainerRef.current.getBoundingClientRect();

        setPopup({
            visible: true,
            word,
            meaning,
            x: wordRect.left - containerRect.left,
            y: wordRect.bottom - containerRect.top + 20,
        });
    };

    // -------------------------------
    // RENDER
    // -------------------------------
    return (
        <div className="flex h-screen font-sans bg-[#E9F1F5]">
            {/* LEFT PANEL - Notes */}
            <div className="w-1/4 p-4 flex flex-col bg-white">
                <div className="flex-1 bg-[#E9F1F5] p-2 rounded-lg mb-3 flex flex-col">
                    <h2 className="font-bold text-lg mb-2">Your Notes</h2>
                    <CytoscapeComponent
                        elements={elementsNotes}
                        style={{ width: "100%", height: "100%" }}
                        layout={{ name: "fcose", animate: true }}
                        cy={handleCyReady}
                    />
                </div>

                <div className="flex-1 overflow-y-auto mb-4 bg-[#E9F1F5] p-4 rounded-lg">
                    {openNotes.map((n) => (
                        <div
                            key={n.id}
                            className={`flex justify-between items-center p-2 border rounded-lg mb-2 cursor-pointer ${
                                activeNote.id === n.id ? "bg-blue-200 border-blue-400" : "bg-white"
                            }`}
                            onClick={() => openNote(n)}
                        >
                            <span className="text-sm">{n.title}</span>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    closeNote(n.title);
                                }}
                                className="text-blue-500 hover:text-blue-700 ml-2"
                            >
                                ✕
                            </button>
                        </div>
                    ))}

                    <input
                        className="w-full border p-2 mb-2 mt-6 rounded-lg text-sm bg-white"
                        placeholder="Title"
                        value={activeNote.title}
                        onChange={(e) => setActiveNote({ ...activeNote, title: e.target.value })}
                    />
                    <textarea
                        className="w-full border p-1 mb-2 h-30 rounded-lg text-sm bg-white"
                        placeholder="Content"
                        value={activeNote.content}
                        onChange={(e) => setActiveNote({ ...activeNote, content: e.target.value })}
                    />
                    <button
                        onClick={saveNote}
                        className="bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm"
                    >
                        Save Note
                    </button>
                </div>
            </div>

            {/* CENTER PANEL - Chat */}
            <div className="w-2/4 p-6 flex flex-col bg-white relative">
                <div  ref={chatContainerRef}
                      className="flex-1 overflow-y-auto rounded-lg bg-white shadow-lg p-4 text-sm leading-relaxed mb-3 relative">
                    {messages.map((m, idx) => (
                        <div
                            key={idx}
                            className={`mb-2 ${
                                m.role === "user"
                                    ? "text-blue-600 font-medium"
                                    : m.role === "assistant"
                                        ? "text-gray-800"
                                        : "text-gray-400 italic"
                            }`}
                        >
                            {m.text.split(" ").map((word, wIdx) => (
                                <span
                                    key={wIdx}
                                    className={`cursor-pointer text-blue-500 px-1 rounded
                                    ${popup.visible && popup.word === word ? "bg-yellow-100" : "text-blue-500"}`}
                                    onClick={(e) => handleWordClick(word, e)}
                                >
                                {word}{" "}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>

                {popup.visible && (
                    <div
                        className="absolute bg-white border shadow-lg p-3 rounded-lg text-sm w-64 z-50"
                        style={{ top: popup.y + 5, left: popup.x }}
                    >
                        <div className="flex justify-between items-center mb-1">
                            <strong className="text-gray-800">{popup.word}</strong>
                            <button
                                onClick={() => setPopup({ ...popup, visible: false })}
                                className="text-gray-500 hover:text-gray-800"
                            >
                                ✕
                            </button>
                        </div>
                        <p className="text-gray-700">{popup.meaning}</p>
                    </div>
                )}
                <div className="flex">
                    <input
                        className="flex-1 bg-[#CDE0E9] p-2 rounded-l-lg text-sm"
                        placeholder="Type your question..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    />
                    <button
                        onClick={sendMessage}
                        className="bg-blue-500 text-white px-4 py-2 rounded-r-lg text-sm"
                    >
                        Send
                    </button>
                </div>
            </div>

            {/* RIGHT PANEL - Organism Graph + Independent Related Studies */}
            <div className="w-1/4 p-4 flex flex-col bg-white">
                <div className="bg-[#E9F1F5] p-4 rounded-lg mb-4 flex flex-col">
                    <h2 className="font-semibold mb-2">Knowledge graph</h2>
                    <select
                        value={selectedOrganism}
                        onChange={(e) => setSelectedOrganism(e.target.value)}
                        className="mb-3 p-1 border rounded bg-[#CDE0E9]"
                    >
                        <option value="Human">Human</option>
                        <option value="Mouse">Mouse</option>
                    </select>
                    <div className="p-2 rounded-lg bg-[#E9F1F5]">
                        <CytoscapeComponent
                            elements={elementsOrganism}
                            style={{ width: "100%", height: "245px" }}
                            layout={{ name: "fcose", animate: true }}
                            cy={handleCyReady}
                        />
                    </div>
                </div>

                <div className="bg-[#E9F1F5] p-4 rounded-lg flex-1 flex flex-col overflow-y-auto">
                    <h2 className="font-semibold mb-2">Related studies</h2>
                    <div className="space-y-2">
                        {relatedStudiesIndependent.map((study) => (
                            <div
                                key={study.id}
                                className="p-4 bg-white rounded-md shadow-sm hover:shadow-md transition-shadow duration-200"
                            >
                                <h3 className="text-md font-semibold text-gray-800">{study.title}</h3>
                                <p className="text-sm text-gray-600 mt-1">{study.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
