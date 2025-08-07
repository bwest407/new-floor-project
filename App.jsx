
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import * as XLSX from "xlsx";

const locations = Array.from({ length: 83 }, (_, i) => i + 1);

// Estimated positions for demo purposes
const markerPositions = locations.map((loc, i) => ({
  id: loc,
  top: `${10 + (i % 10) * 8}%`,
  left: `${5 + Math.floor(i / 10) * 12}%`
}));

export default function FloorMap() {
  const [notes, setNotes] = useState({});
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("floorMapNotes");
    if (stored) setNotes(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("floorMapNotes", JSON.stringify(notes));
  }, [notes]);

  const handleNoteChange = (location, value) => {
    setNotes({ ...notes, [location]: value });
  };

  const handleExportExcel = () => {
    const data = locations.map((loc) => ({
      Location: loc,
      Notes: notes[loc] || ""
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Floor Map Notes");
    XLSX.writeFile(workbook, "floor_map_notes.xlsx");
  };

  const filtered = search
    ? markerPositions.filter((p) => p.id.toString().includes(search))
    : markerPositions;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Interactive Floor Map</h1>
      <Input
        placeholder="Search location number..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-64"
      />
      <Button onClick={handleExportExcel} className="ml-4">Export to Excel</Button>

      <div className="relative w-full h-[80vh] border mt-4 overflow-hidden">
        <img
          src="/floor_map_image.png"
          alt="Floor Layout"
          className="absolute w-full h-full object-contain"
        />
        {filtered.map((marker) => (
          <button
            key={marker.id}
            className="absolute bg-blue-500 text-white rounded-full w-8 h-8 text-sm font-bold shadow-md hover:bg-blue-600"
            style={{ top: marker.top, left: marker.left, transform: "translate(-50%, -50%)" }}
            onClick={() => setSelectedLocation(marker.id)}
          >
            {marker.id}
          </button>
        ))}
      </div>

      {selectedLocation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-lg w-full">
            <h2 className="text-xl font-semibold mb-2">Location #{selectedLocation}</h2>
            <Textarea
              className="w-full min-h-[120px]"
              value={notes[selectedLocation] || ""}
              onChange={(e) => handleNoteChange(selectedLocation, e.target.value)}
              placeholder="Enter parts or notes..."
            />
            <div className="mt-4 flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setSelectedLocation(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
