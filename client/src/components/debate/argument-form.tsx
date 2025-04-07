import { useState } from "react";
import { AlignLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils";

interface ArgumentFormProps {
  side: "proponent" | "opponent";
  onSubmit: (title: string, content: string, stakeAmount: number) => void;
  primaryButtonColor: "primary" | "accent";
  userBalance: number;
}

export default function ArgumentForm({ 
  side, 
  onSubmit, 
  primaryButtonColor,
  userBalance
}: ArgumentFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [citationUrl, setCitationUrl] = useState("");
  const [stakeAmount, setStakeAmount] = useState(10);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !content) {
      return;
    }
    
    if (stakeAmount <= 0 || stakeAmount > userBalance) {
      return;
    }
    
    onSubmit(title, content, stakeAmount);
    
    // Reset form
    setTitle("");
    setContent("");
    setCitationUrl("");
    setStakeAmount(10);
  };
  
  const addCitation = () => {
    if (!citationUrl) return;
    
    // For now, just add a placeholder citation directly in the content
    const nextCitationNumber = (content.match(/\[\d+\]/g) || []).length + 1;
    setContent(content + ` [${nextCitationNumber}]`);
    setCitationUrl("");
  };
  
  return (
    <form onSubmit={handleSubmit} className="p-4 border border-dashed border-gray-300 rounded-lg">
      <h3 className={`font-bold text-${primaryButtonColor} mb-3`}>Add New Argument</h3>
      
      <div className="mb-3">
        <Input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Argument Title"
          className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-${primaryButtonColor}`}
          required
        />
      </div>
      
      <div className="mb-3">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          placeholder="Make your case with evidence and citations..."
          className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-${primaryButtonColor}`}
          required
        />
      </div>
      
      <div className="mb-3">
        <div className="flex items-center">
          <AlignLeft className={`h-5 w-5 text-${primaryButtonColor} mr-2`} />
          <span className="text-sm text-gray-700">Add citations to strengthen your argument</span>
        </div>
        <div className="flex mt-2">
          <Input
            type="text"
            value={citationUrl}
            onChange={(e) => setCitationUrl(e.target.value)}
            placeholder="Paste URL or reference"
            className="flex-grow px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          <Button
            type="button"
            onClick={addCitation}
            className={`bg-${primaryButtonColor} text-white px-4 py-2 rounded-r-md hover:bg-${primaryButtonColor === 'accent' ? 'red-600' : 'blue-600'}`}
          >
            Add
          </Button>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <span className="mr-2 text-sm text-gray-700">Stake amount:</span>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">$</span>
            <Input
              type="number"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(parseFloat(e.target.value) || 0)}
              min={1}
              max={userBalance}
              step={1}
              className={`w-24 pl-8 pr-2 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-${primaryButtonColor}`}
              required
            />
          </div>
          <span className="ml-2 text-xs text-gray-500">
            Balance: {formatCurrency(userBalance)}
          </span>
        </div>
        
        <Button
          type="submit"
          className={`bg-${primaryButtonColor} hover:bg-${primaryButtonColor}/80 text-white px-6 py-2 rounded-md`}
          disabled={stakeAmount <= 0 || stakeAmount > userBalance}
        >
          Submit Argument
        </Button>
      </div>
    </form>
  );
}
