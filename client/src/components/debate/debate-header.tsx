import { useState } from "react";
import { Link } from "wouter";
import { 
  Calendar, 
  Plus, 
  FileText, 
  Share2,
  ChevronDown
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate, timeRemaining, formatCurrency } from "@/lib/utils";
import { Debate, User } from "@shared/schema";

interface DebateHeaderProps {
  debate: Debate;
  creator: User;
}

export default function DebateHeader({ debate, creator }: DebateHeaderProps) {
  const [filter, setFilter] = useState("all");

  return (
    <section className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <div className="flex items-center mb-2">
              <Badge variant="secondary" className="mr-2 uppercase">{debate.category}</Badge>
              <span className="text-sm text-gray-500">{timeRemaining(new Date(debate.endTime))}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">{debate.title}</h1>
            <div className="flex items-center text-sm text-gray-600 mb-4">
              <span>Started by</span>
              <img 
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=24&h=24" 
                alt="Debate Creator" 
                className="rounded-full h-6 w-6 mx-2 border border-gray-200"
              />
              <span className="font-semibold">{creator.username}</span>
              <span className="mx-2">•</span>
              <span>{formatDate(new Date(debate.createdAt))}</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row mt-4 md:mt-0 space-y-2 sm:space-y-0 sm:space-x-2">
            <div className="bg-background rounded-lg px-4 py-3 text-center">
              <div className="text-xl font-bold text-primary">{formatCurrency(debate.totalStake)}</div>
              <div className="text-xs text-gray-500">TOTAL STAKE</div>
            </div>
            <div className="bg-background rounded-lg px-4 py-3 text-center">
              <div className="text-xl font-bold text-primary">{debate.argumentsCount}</div>
              <div className="text-xs text-gray-500">ARGUMENTS</div>
            </div>
            <div className="bg-background rounded-lg px-4 py-3 text-center">
              <div className="text-xl font-bold text-primary">{debate.verifiedPercentage.toFixed(0)}%</div>
              <div className="text-xs text-gray-500">FACT VERIFIED</div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 border-t border-gray-200 pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex space-x-4 mb-4 md:mb-0">
              <Link href="/create-debate">
                <a className="bg-secondary hover:bg-blue-600 text-white px-4 py-2 rounded-md flex items-center">
                  <Plus className="h-5 w-5 mr-2" />
                  Join Debate
                </a>
              </Link>
              <button className="border border-gray-300 text-foreground px-4 py-2 rounded-md flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Rules
              </button>
              <button className="border border-gray-300 text-foreground px-4 py-2 rounded-md flex items-center">
                <Share2 className="h-5 w-5 mr-2" />
                Share
              </button>
            </div>
            
            <div className="flex items-center">
              <span className="text-sm text-gray-600 mr-3">Viewing:</span>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 bg-white text-foreground focus:outline-none focus:ring-2 focus:ring-secondary w-[180px]">
                  <SelectValue placeholder="Select filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Arguments</SelectItem>
                  <SelectItem value="verified">Verified Only</SelectItem>
                  <SelectItem value="disputed">Disputed Only</SelectItem>
                  <SelectItem value="popular">Most Upvoted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
