// CourseBuilder.jsx
import React, { useState, useMemo } from "react";
// Old
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

// New
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";


const sampleSections = [
  {
    id: "sec-" + Date.now(),
    title: "Week 1 - Introduction",
    description: "Course overview and setup",
    published: false,
    lectures: [
      {
        id: "lec-" + (Date.now() + 1),
        title: "Welcome & Course Tour",
        video: null,
        resource: null,
        published: false,
      },
    ],
  },
];

function reorder(list, startIndex, endIndex) {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
}

export default function Course() {
  const [sections, setSections] = useState(sampleSections);

  // selected item: { sectionId, lectureId|null } lectureId null = section selected
  const [selected, setSelected] = useState({
    sectionId: sections[0]?.id || null,
    lectureId: sections[0]?.lectures?.[0]?.id || null,
  });

  // transient form state for the editor
  const selectedSection = useMemo(
    () => sections.find((s) => s.id === selected.sectionId) || null,
    [sections, selected]
  );
  const selectedLecture = useMemo(() => {
    if (!selectedSection || !selected.lectureId) return null;
    return selectedSection.lectures.find((l) => l.id === selected.lectureId) || null;
  }, [selectedSection, selected]);

  // ---- CRUD handlers ----
  const addSection = () => {
    const newSec = {
      id: "sec-" + Date.now(),
      title: "New Section",
      description: "",
      published: false,
      lectures: [],
    };
    setSections((prev) => {
      const next = [...prev, newSec];
      setSelected({ sectionId: newSec.id, lectureId: null });
      return next;
    });
  };

  const updateSection = (sectionId, patch) => {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, ...patch } : s)));
  };

  const deleteSection = (sectionId) => {
    setSections((prev) => {
      const next = prev.filter((s) => s.id !== sectionId);
      if (next.length > 0) {
        setSelected({ sectionId: next[0].id, lectureId: next[0].lectures?.[0]?.id || null });
      } else {
        setSelected({ sectionId: null, lectureId: null });
      }
      return next;
    });
  };

  const addLecture = (sectionId) => {
    const newLec = {
      id: "lec-" + Date.now(),
      title: "New Lecture",
      video: null,
      resource: null,
      published: false,
    };
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, lectures: [...s.lectures, newLec] } : s))
    );
    setSelected({ sectionId, lectureId: newLec.id });
  };

  const updateLecture = (sectionId, lectureId, patch) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              lectures: s.lectures.map((l) => (l.id === lectureId ? { ...l, ...patch } : l)),
            }
          : s
      )
    );
  };

  const deleteLecture = (sectionId, lectureId) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId ? { ...s, lectures: s.lectures.filter((l) => l.id !== lectureId) } : s
      )
    );
    // set new selection
    const sec = sections.find((s) => s.id === sectionId);
    const remaining = sec ? sec.lectures.filter((l) => l.id !== lectureId) : [];
    setSelected({
      sectionId,
      lectureId: remaining.length ? remaining[0].id : null,
    });
  };

  // File upload handlers (frontend only: store file object or filename)
  const handleVideoUpload = (sectionId, lectureId, file) => {
    updateLecture(sectionId, lectureId, { video: file ? file.name : null });
  };
  const handleResourceUpload = (sectionId, lectureId, file) => {
    updateLecture(sectionId, lectureId, { resource: file ? file.name : null });
  };

  // drag & drop: either reordering sections or reordering lectures within a section
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const { source, destination, type } = result;

    // Reorder sections
    if (type === "SECTION") {
      setSections((prev) => reorder(prev, source.index, destination.index));
      return;
    }

    // Reorder lectures within the same section or move between sections
    if (type === "LECTURE") {
      const srcSectionId = source.droppableId;
      const dstSectionId = destination.droppableId;

      setSections((prev) => {
        const prevClone = JSON.parse(JSON.stringify(prev)); // simple deep clone for safe edits
        const srcIndex = prevClone.findIndex((s) => s.id === srcSectionId);
        const dstIndex = prevClone.findIndex((s) => s.id === dstSectionId);
        if (srcIndex === -1 || dstIndex === -1) return prev;

        const [moved] = prevClone[srcIndex].lectures.splice(source.index, 1);
        prevClone[dstIndex].lectures.splice(destination.index, 0, moved);
        return prevClone;
      });
    }
  };

  // small helper to format preview text
  const lecturePreviewText = (lec) =>
    lec ? `${lec.title} ${lec.published ? "· (Published)" : ""}` : "Select a lecture";

  return (
    <div className="flex h-full min-h-[80vh] bg-gray-50">
      <DragDropContext onDragEnd={onDragEnd}>
        {/* LEFT: Outline */}
        <div className="w-96 p-4 border-r border-gray-200 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Course Outline</h2>
            <div className="flex gap-2">
              <button
                onClick={addSection}
                className="px-3 py-1.5 bg-yellow-400 hover:bg-yellow-500 text-black rounded-md text-sm"
              >
                + Add Section
              </button>
            </div>
          </div>

          {/* Sections droppable */}
          <Droppable droppableId="all-sections" type="SECTION">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3">
                {sections.map((section, secIndex) => (
                  <Draggable draggableId={section.id} index={secIndex} key={section.id}>
                    {(draggableProvided, snapshot) => (
                      <div
                        ref={draggableProvided.innerRef}
                        {...draggableProvided.draggableProps}
                        className={`rounded-lg border p-3 ${
                          selected.sectionId === section.id ? "ring-2 ring-yellow-300" : ""
                        } ${snapshot.isDragging ? "bg-gray-100" : "bg-white"}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div {...draggableProvided.dragHandleProps} className="cursor-grab">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
                              </svg>
                            </div>

                            <div>
                              <button
                                onClick={() => setSelected({ sectionId: section.id, lectureId: null })}
                                className="text-left"
                              >
                                <h3 className="text-sm font-medium text-gray-800">{section.title}</h3>
                                <p className="text-xs text-gray-500">{section.lectures.length} lectures</p>
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              title="Add lecture"
                              onClick={() => addLecture(section.id)}
                              className="px-2 py-1 text-xs bg-gray-100 rounded-md hover:bg-gray-200"
                            >
                              + Lec
                            </button>
                            <button
                              title={section.published ? "Unpublish section" : "Publish section"}
                              onClick={() => updateSection(section.id, { published: !section.published })}
                              className={`px-2 py-1 text-xs rounded-md ${
                                section.published ? "bg-green-100" : "bg-gray-100"
                              }`}
                            >
                              {section.published ? "Published" : "Draft"}
                            </button>
                            <button
                              title="Delete section"
                              onClick={() => deleteSection(section.id)}
                              className="px-2 py-1 text-xs text-red-600 rounded-md hover:bg-red-50"
                            >
                              Del
                            </button>
                          </div>
                        </div>

                        {/* lectures droppable inside each section */}
                        <div className="mt-3 pl-6">
                          <Droppable droppableId={section.id} type="LECTURE">
                            {(dropProvided) => (
                              <div ref={dropProvided.innerRef} {...dropProvided.droppableProps} className="space-y-2">
                                {section.lectures.map((lec, lecIndex) => (
                                  <Draggable draggableId={lec.id} index={lecIndex} key={lec.id}>
                                    {(dragProvided, dragSnapshot) => (
                                      <div
                                        ref={dragProvided.innerRef}
                                        {...dragProvided.draggableProps}
                                        className={`flex items-center justify-between gap-2 p-2 rounded-md ${
                                          selected.lectureId === lec.id ? "bg-yellow-50" : "bg-transparent"
                                        } ${dragSnapshot.isDragging ? "bg-gray-100" : ""}`}
                                      >
                                        <div className="flex items-center gap-2">
                                          <div {...dragProvided.dragHandleProps} className="cursor-grab">
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              className="h-4 w-4 text-gray-400"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              stroke="currentColor"
                                            >
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
                                            </svg>
                                          </div>

                                          <button
                                            onClick={() => setSelected({ sectionId: section.id, lectureId: lec.id })}
                                            className="text-left text-sm"
                                          >
                                            <div className="font-medium text-gray-800">{lec.title}</div>
                                            <div className="text-xs text-gray-500">
                                              {lec.video ? lec.video : "No video"} · {lec.resource ? "PDF" : "No resource"}
                                            </div>
                                          </button>
                                        </div>

                                        <div className="flex items-center gap-2">
                                          <button
                                            onClick={() =>
                                              updateLecture(section.id, lec.id, { published: !lec.published })
                                            }
                                            className={`text-xs px-2 py-0.5 rounded-md ${
                                              lec.published ? "bg-green-100" : "bg-gray-100"
                                            }`}
                                          >
                                            {lec.published ? "Pub" : "Draft"}
                                          </button>

                                          <button
                                            onClick={() => deleteLecture(section.id, lec.id)}
                                            className="text-xs text-red-600 px-2 py-0.5 rounded-md hover:bg-red-50"
                                          >
                                            Del
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                                {dropProvided.placeholder}
                              </div>
                            )}
                          </Droppable>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>

        {/* RIGHT: Editor */}
        <div className="flex-1 p-6">
          {!selected.sectionId ? (
            <div className="rounded-md p-6 bg-white shadow-sm">
              <h3 className="text-lg font-semibold">No section selected</h3>
              <p className="text-sm text-gray-500">Add a section to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Section Editor */}
              <div className="md:col-span-2 bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">Section</h3>
                    <p className="text-sm text-gray-500">Edit section details</p>
                  </div>
                  <div>
                    <button
                      onClick={() => deleteSection(selected.sectionId)}
                      className="px-3 py-1 text-sm text-red-600 rounded-md hover:bg-red-50"
                    >
                      Delete Section
                    </button>
                  </div>
                </div>

                <label className="block mb-2 text-sm font-medium">Title</label>
                <input
                  className="w-full mb-4 border border-gray-300 rounded-md px-3 py-2"
                  value={selectedSection?.title || ""}
                  onChange={(e) => updateSection(selected.sectionId, { title: e.target.value })}
                />

                <label className="block mb-2 text-sm font-medium">Description</label>
                <textarea
                  className="w-full mb-4 border border-gray-300 rounded-md px-3 py-2"
                  rows={3}
                  value={selectedSection?.description || ""}
                  onChange={(e) => updateSection(selected.sectionId, { description: e.target.value })}
                />

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!selectedSection?.published}
                      onChange={() => updateSection(selected.sectionId, { published: !selectedSection.published })}
                    />
                    <span className="text-sm">Published</span>
                  </label>

                  <button
                    onClick={() => addLecture(selected.sectionId)}
                    className="ml-auto px-3 py-1 bg-yellow-400 hover:bg-yellow-500 text-black rounded-md text-sm"
                  >
                    + Add Lecture
                  </button>
                </div>

                {/* Section's Lecture quick list */}
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Lectures in this section</h4>
                  <ul className="space-y-2">
                    {selectedSection.lectures.map((lec) => (
                      <li key={lec.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                        <div>
                          <div className="text-sm font-medium text-gray-800">{lec.title}</div>
                          <div className="text-xs text-gray-500">{lec.video ?? "No video uploaded"}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelected({ sectionId: selected.sectionId, lectureId: lec.id })}
                            className="text-xs px-2 py-1 bg-white border rounded-md"
                          >
                            Edit
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Lecture Editor */}
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold mb-2">Lecture</h3>
                {!selectedLecture ? (
                  <div className="text-sm text-gray-500">
                    Select a lecture or add a new lecture to edit its details.
                  </div>
                ) : (
                  <>
                    <label className="block mb-2 text-sm font-medium">Lecture Title</label>
                    <input
                      className="w-full mb-3 border border-gray-300 rounded-md px-3 py-2"
                      value={selectedLecture.title}
                      onChange={(e) => updateLecture(selected.sectionId, selected.lectureId, { title: e.target.value })}
                    />

                    <label className="block mb-2 text-sm font-medium">Upload Video</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleVideoUpload(selected.sectionId, selected.lectureId, e.target.files[0])}
                      className="w-full mb-2"
                    />
                    <div className="text-xs text-gray-500 mb-3">
                      {selectedLecture.video ? `Uploaded: ${selectedLecture.video}` : "No video uploaded"}
                    </div>

                    <label className="block mb-2 text-sm font-medium">Upload Resource (PDF / ZIP)</label>
                    <input
                      type="file"
                      accept=".pdf,application/zip"
                      onChange={(e) => handleResourceUpload(selected.sectionId, selected.lectureId, e.target.files[0])}
                      className="w-full mb-2"
                    />
                    <div className="text-xs text-gray-500 mb-3">
                      {selectedLecture.resource ? `Uploaded: ${selectedLecture.resource}` : "No resource uploaded"}
                    </div>

                    <div className="flex items-center gap-3 mt-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={!!selectedLecture.published}
                          onChange={() =>
                            updateLecture(selected.sectionId, selected.lectureId, { published: !selectedLecture.published })
                          }
                        />
                        <span className="text-sm">Published</span>
                      </label>

                      <button
                        onClick={() => deleteLecture(selected.sectionId, selected.lectureId)}
                        className="ml-auto px-3 py-1 text-sm rounded-md text-red-600 hover:bg-red-50"
                      >
                        Delete Lecture
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </DragDropContext>
    </div>
  );
}
