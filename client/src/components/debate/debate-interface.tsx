import { useState } from "react";
import { Argument, Citation, Debate, User } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Info, Clock, Zap, Award, AlertTriangle, Shield } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
  const [expandedColumn, setExpandedColumn] = useState<string | null>(null);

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

  // Calculate debate score
  const calculateDebateStats = () => {
    const proponentVerified = proponentArguments.filter(arg => arg.verificationStatus === "verified").length;
    const proponentDisputed = proponentArguments.filter(arg => arg.verificationStatus === "disputed").length;
    const proponentTotal = proponentArguments.length;
    
    const opponentVerified = opponentArguments.filter(arg => arg.verificationStatus === "verified").length;
    const opponentDisputed = opponentArguments.filter(arg => arg.verificationStatus === "disputed").length;
    const opponentTotal = opponentArguments.length;
    
    const proCredibility = proponentTotal > 0 
      ? ((proponentVerified / proponentTotal) * 100) - ((proponentDisputed / proponentTotal) * 25) 
      : 0;
    
    const oppCredibility = opponentTotal > 0 
      ? ((opponentVerified / opponentTotal) * 100) - ((opponentDisputed / opponentTotal) * 25) 
      : 0;
    
    return {
      proponentScore: Math.max(0, Math.min(100, proCredibility)),
      opponentScore: Math.max(0, Math.min(100, oppCredibility)),
      proponentStake: formatStakeTotal(proponentArguments),
      opponentStake: formatStakeTotal(opponentArguments),
      proponentVerified,
      opponentVerified,
      proponentDisputed,
      opponentDisputed
    };
  };

  const stats = calculateDebateStats();
  
  const toggleColumnExpansion = (column: string) => {
    if (expandedColumn === column) {
      setExpandedColumn(null);
    } else {
      setExpandedColumn(column);
    }
  };

  return (
    <div className="relative">
      {/* Debate Progress Bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-3">
            <h2 className="text-xl font-bold text-foreground">{debate.title}</h2>
            <div className="flex items-center space-x-3">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant="outline" className="flex items-center gap-1 px-3 py-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Active Debate</span>
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>This debate is currently active and accepting new arguments</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant="outline" className="flex items-center gap-1 px-3 py-1">
                      <Zap className="h-3.5 w-3.5" />
                      <span>Staked ${(parseFloat(stats.proponentStake.slice(1)) + parseFloat(stats.opponentStake.slice(1))).toFixed(0)}</span>
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Total amount staked by all participants</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 items-center">
            <div className="w-full sm:w-2/5 flex items-center">
              <span className="text-primary font-semibold mr-2 whitespace-nowrap">Proponent</span>
              <div className="relative w-full h-2.5 bg-primary/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all" 
                  style={{ width: `${stats.proponentScore}%` }}
                />
              </div>
              <span className="ml-2 text-sm font-medium">{stats.proponentScore.toFixed(0)}%</span>
            </div>
            
            <div className="flex items-center justify-center px-2">
              <Award className="h-5 w-5 text-amber-500" />
            </div>
            
            <div className="w-full sm:w-2/5 flex items-center">
              <span className="text-accent font-semibold mr-2 whitespace-nowrap">Opponent</span>
              <div className="relative w-full h-2.5 bg-accent/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-accent rounded-full transition-all" 
                  style={{ width: `${stats.opponentScore}%` }}
                />
              </div>
              <span className="ml-2 text-sm font-medium">{stats.opponentScore.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>
      
      <main className="container mx-auto px-4 py-6 pb-64">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Proponent Column */}
          <section className={`transition-all duration-300 ${
            expandedColumn === "opponent" ? "lg:w-1/3" : expandedColumn === "proponent" ? "lg:w-2/3" : "lg:w-1/2"
          } space-y-6`}>
            <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div className="bg-primary/5 p-4 border-b border-primary/10">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">P</div>
                    <div className="ml-3">
                      <div className="font-semibold text-primary">Proponent</div>
                      <div className="text-sm text-gray-500">Supporting the motion</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                      {stats.proponentStake} Staked
                    </div>
                    
                    <button 
                      onClick={() => toggleColumnExpansion("proponent")}
                      className="p-1 rounded-full hover:bg-primary/10 transition-colors duration-200"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" viewBox="0 0 20 20" fill="currentColor">
                        {expandedColumn === "proponent" ? (
                          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        ) : (
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        )}
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-white rounded p-2 text-center">
                    <div className="font-semibold text-primary">{proponentArguments.length}</div>
                    <div className="text-gray-500">Arguments</div>
                  </div>
                  <div className="bg-white rounded p-2 text-center">
                    <div className="font-semibold text-green-600">{stats.proponentVerified}</div>
                    <div className="text-gray-500">Verified</div>
                  </div>
                  <div className="bg-white rounded p-2 text-center">
                    <div className="font-semibold text-red-500">{stats.proponentDisputed}</div>
                    <div className="text-gray-500">Disputed</div>
                  </div>
                </div>
              </div>
              
              <div className="p-4 space-y-4">
                {/* Proponent Arguments */}
                {proponentArguments.length > 0 ? (
                  proponentArguments.map(argument => (
                    <ArgumentCard
                      key={argument.id}
                      argument={argument}
                      onCitationClick={handleCitationClick}
                      onLike={() => onLikeArgument(argument.id)}
                      highlightColor="primary"
                    />
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg">
                    <div className="flex justify-center mb-2">
                      <Info className="h-6 w-6" />
                    </div>
                    <p className="text-sm">No arguments have been made yet.</p>
                    <p className="text-sm mt-1">Be the first to support this side!</p>
                  </div>
                )}
                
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
            </div>
          </section>
          
          {/* Opponent Column */}
          <section className={`transition-all duration-300 ${
            expandedColumn === "proponent" ? "lg:w-1/3" : expandedColumn === "opponent" ? "lg:w-2/3" : "lg:w-1/2"
          } space-y-6`}>
            <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div className="bg-accent/5 p-4 border-b border-accent/10">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center text-white font-bold">O</div>
                    <div className="ml-3">
                      <div className="font-semibold text-accent">Opponent</div>
                      <div className="text-sm text-gray-500">Challenging the motion</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="bg-accent/10 text-accent px-3 py-1 rounded-full text-sm font-medium">
                      {stats.opponentStake} Staked
                    </div>
                    
                    <button 
                      onClick={() => toggleColumnExpansion("opponent")}
                      className="p-1 rounded-full hover:bg-accent/10 transition-colors duration-200"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-accent" viewBox="0 0 20 20" fill="currentColor">
                        {expandedColumn === "opponent" ? (
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        ) : (
                          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        )}
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-white rounded p-2 text-center">
                    <div className="font-semibold text-accent">{opponentArguments.length}</div>
                    <div className="text-gray-500">Arguments</div>
                  </div>
                  <div className="bg-white rounded p-2 text-center">
                    <div className="font-semibold text-green-600">{stats.opponentVerified}</div>
                    <div className="text-gray-500">Verified</div>
                  </div>
                  <div className="bg-white rounded p-2 text-center">
                    <div className="font-semibold text-red-500">{stats.opponentDisputed}</div>
                    <div className="text-gray-500">Disputed</div>
                  </div>
                </div>
              </div>
              
              <div className="p-4 space-y-4">
                {/* Opponent Arguments */}
                {opponentArguments.length > 0 ? (
                  opponentArguments.map(argument => (
                    <ArgumentCard
                      key={argument.id}
                      argument={argument}
                      onCitationClick={handleCitationClick}
                      onLike={() => onLikeArgument(argument.id)}
                      highlightColor="accent"
                    />
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg">
                    <div className="flex justify-center mb-2">
                      <Info className="h-6 w-6" />
                    </div>
                    <p className="text-sm">No arguments have been made yet.</p>
                    <p className="text-sm mt-1">Be the first to challenge this motion!</p>
                  </div>
                )}
                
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
