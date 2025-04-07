import { Clock, Heart, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Argument } from "@shared/schema";
import { timeAgo, extractCitations } from "@/lib/utils";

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
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "verified": return "success";
      case "disputed": return "disputed";
      case "pending": return "pending";
      default: return "pending";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "verified": return "Verified";
      case "disputed": return "Disputed";
      case "pending": return "Verification Pending";
      default: return "Pending";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        );
      case "disputed":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const getContentWithCitations = (content: string) => {
    // Replace citation numbers with clickable spans
    return content.replace(/\[(\d+)\]/g, (match, citationNumber) => {
      return `<span class="citation-number" data-citation="${citationNumber}">${match}</span>`;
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

  return (
    <div className={`p-4 bg-background rounded-lg mb-4 ${argument.verificationStatus}`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className={`font-bold text-${highlightColor}`}>{argument.title}</h3>
        <Badge 
          variant={getStatusVariant(argument.verificationStatus)} 
          className="flex items-center"
        >
          {getStatusIcon(argument.verificationStatus)}
          {getStatusLabel(argument.verificationStatus)}
        </Badge>
      </div>
      
      <div 
        className="debate-content text-foreground leading-relaxed"
        onClick={handleCitationClick}
        dangerouslySetInnerHTML={{ __html: getContentWithCitations(argument.content) }}
      />
      
      {argument.aiAnalysis && argument.verificationStatus === "disputed" && (
        <div className="bg-accent/10 p-3 rounded-md mt-3 border border-accent/20">
          <div className="flex items-start">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-accent flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <h4 className="font-bold text-accent text-sm">AI Fact Check Dispute</h4>
              <p className="text-sm mt-1">{argument.aiAnalysis}</p>
              <button className="mt-2 text-xs bg-white text-accent border border-accent/20 px-2 py-1 rounded hover:bg-accent/5">View Full Analysis</button>
            </div>
          </div>
        </div>
      )}
      
      {argument.aiAnalysis && argument.verificationStatus === "pending" && (
        <div className="bg-yellow-500/10 p-3 rounded-md mt-3 border border-yellow-500/20">
          <div className="flex items-start">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-yellow-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h4 className="font-bold text-yellow-600 text-sm">Verification In Progress</h4>
              <p className="text-sm mt-1">Our AI is currently analyzing this argument for accuracy. Results expected shortly.</p>
              <div className="mt-2 w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="bg-yellow-500 h-full rounded-full" style={{ width: '65%' }}></div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="mt-4 flex justify-between items-center">
        <div className="flex items-center text-sm text-gray-500">
          <Clock className="h-4 w-4 mr-1" />
          Posted {timeAgo(new Date(argument.createdAt))}
        </div>
        <div className="flex items-center space-x-4">
          <button 
            className={`text-gray-500 hover:text-${highlightColor} flex items-center`}
            onClick={onLike}
          >
            <Heart className="h-5 w-5 mr-1" />
            {argument.likesCount}
          </button>
          <button className={`text-gray-500 hover:text-${highlightColor} flex items-center`}>
            <MessageSquare className="h-5 w-5 mr-1" />
            Reply
          </button>
        </div>
      </div>
    </div>
  );
}
