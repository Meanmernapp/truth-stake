import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import CitationCard from "./citation-card";
import { Citation } from "@shared/schema";

interface CitationPanelProps {
  citations: Citation[];
  isOpen: boolean;
  onToggle: () => void;
}

export default function CitationPanel({ 
  citations, 
  isOpen, 
  onToggle 
}: CitationPanelProps) {
  const [highlightedCitationId, setHighlightedCitationId] = useState<number | null>(null);

  return (
    <div className="fixed bottom-0 w-full border-t border-gray-200 bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="py-3 flex justify-between items-center">
          <h3 className="font-bold text-primary">Citations & References</h3>
          <button className="text-gray-500" onClick={onToggle}>
            {isOpen ? <ChevronDown className="h-6 w-6" /> : <ChevronUp className="h-6 w-6" />}
          </button>
        </div>
        
        {isOpen && (
          <div className="pb-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {citations.length > 0 ? (
              citations.map((citation, index) => (
                <CitationCard 
                  key={citation.id} 
                  citation={citation}
                  index={index + 1}
                  isHighlighted={citation.id === highlightedCitationId}
                  onHighlight={() => setHighlightedCitationId(citation.id)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-6 text-gray-500">
                No citations available for this debate yet.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
