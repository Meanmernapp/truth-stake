import { useState } from "react";
import { Argument, Citation, Debate, User } from "@shared/schema";
import ArgumentCard from "./argument-card";
import ArgumentForm from "./argument-form";
import CitationPanel from "./citation-panel";

interface DebateInterfaceProps {
  debate: Debate;
  proponentArguments: Argument[];
  opponentArguments: Argument[];
  citations: Citation[];
  onSubmitArgument: (side: string, title: string, content: string, stakeAmount: number) => void;
  onLikeArgument: (argumentId: number) => void;
  currentUser: User;
}

export default function DebateInterface({
  debate,
  proponentArguments,
  opponentArguments,
  citations,
  onSubmitArgument,
  onLikeArgument,
  currentUser
}: DebateInterfaceProps) {
  const [activeCitations, setActiveCitations] = useState<Citation[]>([]);
  const [isCitationPanelOpen, setIsCitationPanelOpen] = useState(true);

  const toggleCitationPanel = () => {
    setIsCitationPanelOpen(!isCitationPanelOpen);
  };

  const handleCitationClick = (citationNumbers: number[]) => {
    // Find the citations by their numbers and show them in the panel
    const relevantCitations = citations.filter((citation, index) => 
      citationNumbers.includes(index + 1)
    );
    setActiveCitations(relevantCitations);
    
    // Make sure citation panel is open
    if (!isCitationPanelOpen) {
      setIsCitationPanelOpen(true);
    }
  };

  return (
    <div className="relative">
      <main className="container mx-auto px-4 py-6 pb-64">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Proponent Column */}
          <section className="lg:w-1/2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">P</div>
                  <div className="ml-3">
                    <div className="font-semibold text-primary">Proponent</div>
                    <div className="text-sm text-gray-500">Supporting the motion</div>
                  </div>
                </div>
                <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                  {formatStakeTotal(proponentArguments)} Staked
                </div>
              </div>
              
              {/* Proponent Arguments */}
              {proponentArguments.map(argument => (
                <ArgumentCard
                  key={argument.id}
                  argument={argument}
                  onCitationClick={handleCitationClick}
                  onLike={() => onLikeArgument(argument.id)}
                  highlightColor="primary"
                />
              ))}
              
              {/* New Argument Form */}
              <ArgumentForm 
                side="proponent" 
                onSubmit={(title, content, stakeAmount) => 
                  onSubmitArgument("proponent", title, content, stakeAmount)
                }
                primaryButtonColor="primary"
                userBalance={currentUser.balance}
              />
            </div>
          </section>
          
          {/* Opponent Column */}
          <section className="lg:w-1/2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center text-white font-bold">O</div>
                  <div className="ml-3">
                    <div className="font-semibold text-accent">Opponent</div>
                    <div className="text-sm text-gray-500">Challenging the motion</div>
                  </div>
                </div>
                <div className="bg-accent/10 text-accent px-3 py-1 rounded-full text-sm font-medium">
                  {formatStakeTotal(opponentArguments)} Staked
                </div>
              </div>
              
              {/* Opponent Arguments */}
              {opponentArguments.map(argument => (
                <ArgumentCard
                  key={argument.id}
                  argument={argument}
                  onCitationClick={handleCitationClick}
                  onLike={() => onLikeArgument(argument.id)}
                  highlightColor="accent"
                />
              ))}
              
              {/* New Argument Form */}
              <ArgumentForm 
                side="opponent" 
                onSubmit={(title, content, stakeAmount) => 
                  onSubmitArgument("opponent", title, content, stakeAmount)
                }
                primaryButtonColor="accent"
                userBalance={currentUser.balance}
              />
            </div>
          </section>
        </div>
      </main>
      
      {/* Citation Panel */}
      <CitationPanel
        citations={activeCitations.length > 0 ? activeCitations : citations}
        isOpen={isCitationPanelOpen}
        onToggle={toggleCitationPanel}
      />
    </div>
  );
}

function formatStakeTotal(args: Argument[]): string {
  const total = args.reduce((sum, arg) => sum + arg.stakeAmount, 0);
  return `$${total.toFixed(0)}`;
}
