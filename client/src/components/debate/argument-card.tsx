import { Clock, Heart, MessageSquare, Award, Check, AlertTriangle, Info, Share2, Bookmark, ThumbsUp, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Argument } from "@shared/schema";
import { timeAgo, extractCitations } from "@/lib/utils";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";

interface ArgumentCardProps {
  argument: Argument;
  onCitationClick: (citationNumbers: number[]) => void;
  onLike: () => void;
  highlightColor: "primary" | "accent";
}

export default function ArgumentCard({ 
  argument, 
  onCitationClick, 
  onLike,
  highlightColor 
}: ArgumentCardProps) {
  const [expanded, setExpanded] = useState(false);
  
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "verified": return "success";
      case "disputed": return "destructive";
      case "pending": return "secondary";
      default: return "secondary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "verified": return "AI Verified";
      case "disputed": return "Disputed";
      case "pending": return "Verification Pending";
      default: return "Pending";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <Check className="h-3.5 w-3.5 mr-1" />;
      case "disputed":
        return <AlertTriangle className="h-3.5 w-3.5 mr-1" />;
      default:
        return <Info className="h-3.5 w-3.5 mr-1" />;
    }
  };
  
  const citationsCount = (content: string) => {
    const matches = content.match(/\[\d+\]/g);
    return matches ? matches.length : 0;
  };

  const getContentWithCitations = (content: string) => {
    // Replace citation numbers with clickable spans
    return content.replace(/\[(\d+)\]/g, (match, citationNumber) => {
      return `<span class="citation-number cursor-pointer inline-flex items-center justify-center bg-secondary/20 text-secondary hover:bg-secondary/30 rounded px-1.5 text-xs font-semibold transition-colors" data-citation="${citationNumber}">${match}</span>`;
    });
  };

  const handleCitationClick = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    
    if (target.classList.contains('citation-number')) {
      const citationNumber = target.getAttribute('data-citation');
      if (citationNumber) {
        onCitationClick([parseInt(citationNumber)]);
      }
    }
  };
  
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };
  
  // Calculate credibility score based on verification status and staked amount
  const getCredibilityScore = () => {
    let baseScore = 60; // Default middle score
    
    // Adjust score based on verification status
    if (argument.verificationStatus === "verified") {
      baseScore += 30;
    } else if (argument.verificationStatus === "disputed") {
      baseScore -= 30;
    }
    
    // Adjust score based on stake amount (higher stakes = more confidence)
    const stakeBonus = Math.min(10, Math.floor(argument.stakeAmount / 10));
    baseScore += stakeBonus;
    
    // Cap the score between 0 and 100
    return Math.max(0, Math.min(100, baseScore));
  };
  
  const credibilityScore = getCredibilityScore();
  const citationCount = citationsCount(argument.content);

  return (
    <div className={cn(
      "border rounded-lg overflow-hidden transition-all duration-200",
      argument.verificationStatus === "verified" ? "border-green-200 bg-green-50/30" : 
      argument.verificationStatus === "disputed" ? "border-red-200 bg-red-50/30" : 
      "border-gray-200 bg-background",
      expanded && "shadow-md"
    )}>
      <div className="p-4">
        <div className="flex justify-between items-start mb-3 gap-2">
          <h3 className={`font-bold text-${highlightColor} text-lg`}>{argument.title}</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge 
                  variant={getStatusVariant(argument.verificationStatus)} 
                  className="flex items-center"
                >
                  {getStatusIcon(argument.verificationStatus)}
                  {getStatusLabel(argument.verificationStatus)}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                {argument.verificationStatus === "verified" 
                  ? "This argument has been verified by our AI fact-checker" 
                  : argument.verificationStatus === "disputed"
                  ? "Our AI has found issues with the facts in this argument"
                  : "This argument is currently being checked by our AI"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        {/* Argument metadata */}
        <div className="flex items-center justify-between mb-3 text-xs text-gray-500">
          <div className="flex items-center">
            <Clock className="h-3.5 w-3.5 mr-1" />
            <span>{timeAgo(new Date(argument.createdAt))}</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center" title="Citations">
              <Shield className="h-3.5 w-3.5 mr-1 text-blue-500" />
              <span>{citationCount} citation{citationCount !== 1 ? 's' : ''}</span>
            </div>
            
            <div className="flex items-center" title="Stake Amount">
              <Award className="h-3.5 w-3.5 mr-1 text-amber-500" />
              <span>${argument.stakeAmount}</span>
            </div>
          </div>
        </div>
        
        {/* Credibility meter */}
        <div className="mb-4 bg-gray-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className={cn(
              "h-full rounded-full",
              credibilityScore >= 80 ? "bg-green-500" :
              credibilityScore >= 60 ? "bg-blue-500" :
              credibilityScore >= 40 ? "bg-yellow-500" :
              credibilityScore >= 20 ? "bg-orange-500" : "bg-red-500"
            )}
            style={{ width: `${credibilityScore}%` }}
          />
        </div>
        
        {/* Content with max height when not expanded */}
        <div 
          className={cn(
            "debate-content text-foreground leading-relaxed overflow-hidden",
            !expanded && "max-h-24"
          )}
          onClick={handleCitationClick}
          dangerouslySetInnerHTML={{ __html: getContentWithCitations(argument.content) }}
        />
        
        {/* Expand/collapse button */}
        {argument.content.length > 150 && (
          <button 
            className={`mt-2 text-${highlightColor} hover:underline text-sm font-medium`}
            onClick={toggleExpanded}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
        
        {/* AI Analysis for disputed arguments */}
        {argument.aiAnalysis && argument.verificationStatus === "disputed" && (
          <div className="bg-red-50 p-3 rounded-md mt-4 border border-red-200">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 mr-2 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-red-700 text-sm">AI Fact Check Dispute</h4>
                <p className="text-sm mt-1 text-gray-700">{argument.aiAnalysis}</p>
                <button className="mt-2 text-xs bg-white text-red-600 border border-red-200 px-2 py-1 rounded hover:bg-red-50">
                  View Full Analysis
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* AI Analysis for verified arguments */}
        {argument.aiAnalysis && argument.verificationStatus === "verified" && (
          <div className="bg-green-50 p-3 rounded-md mt-4 border border-green-200">
            <div className="flex items-start">
              <Check className="h-5 w-5 mr-2 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-green-700 text-sm">AI Verification Passed</h4>
                <p className="text-sm mt-1 text-gray-700">
                  This argument's key claims have been verified with available evidence.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Pending verification state */}
        {argument.verificationStatus === "pending" && (
          <div className="bg-blue-50 p-3 rounded-md mt-4 border border-blue-200">
            <div className="flex items-start">
              <Info className="h-5 w-5 mr-2 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-blue-700 text-sm">Verification In Progress</h4>
                <p className="text-sm mt-1 text-gray-700">
                  Our AI is currently analyzing this argument for accuracy.
                </p>
                <div className="mt-2 w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full animate-pulse" style={{ width: '65%' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Action buttons */}
        <div className="mt-4 flex justify-between items-center border-t pt-3">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className={`text-gray-500 hover:text-${highlightColor} flex items-center transition-colors`}
                  onClick={onLike}
                >
                  <ThumbsUp className="h-4 w-4 mr-1" />
                  <span className="text-sm">{argument.likesCount}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Upvote this argument</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <div className="flex items-center gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className={`text-gray-500 hover:text-${highlightColor} p-1 rounded-full transition-colors`}>
                    <Bookmark className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Save this argument</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className={`text-gray-500 hover:text-${highlightColor} p-1 rounded-full transition-colors`}>
                    <Share2 className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Share this argument</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className={`text-gray-500 hover:text-${highlightColor} p-1 rounded-full transition-colors`}>
                    <MessageSquare className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Reply to this argument</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>
    </div>
  );
}
