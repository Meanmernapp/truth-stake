import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Debate, User, Argument, Citation } from "@shared/schema";
import DebateHeader from "@/components/debate/debate-header";
import DebateInterface from "@/components/debate/debate-interface";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function DebatePage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  
  // Mock user for now
  const [currentUser, setCurrentUser] = useState<User>({
    id: 1,
    username: "demo_user",
    password: "",
    balance: 125.50,
    createdAt: new Date()
  });

  // Fetch debate data
  const { data: debate, isLoading: isLoadingDebate } = useQuery<Debate>({
    queryKey: [`/api/debates/${id}`],
  });

  // Fetch creator data
  const { data: creator, isLoading: isLoadingCreator } = useQuery<User>({
    queryKey: [debate ? `/api/users/${debate?.creatorId}` : null],
    enabled: !!debate,
  });

  // Fetch arguments
  const { data: debateArguments, isLoading: isLoadingArguments } = useQuery<Argument[]>({
    queryKey: [`/api/debates/${id}/arguments`],
  });

  // Get arguments by side
  const proponentArguments = debateArguments?.filter((arg: Argument) => arg.side === "proponent") || [];
  const opponentArguments = debateArguments?.filter((arg: Argument) => arg.side === "opponent") || [];

  // Fetch citations for all arguments
  const [citations, setCitations] = useState<Citation[]>([]);
  const [isLoadingCitations, setIsLoadingCitations] = useState(false);

  useEffect(() => {
    if (debateArguments && debateArguments.length > 0) {
      setIsLoadingCitations(true);
      
      const fetchCitations = async () => {
        try {
          const citationPromises = debateArguments.map((arg: Argument) => 
            fetch(`/api/arguments/${arg.id}/citations`).then(res => res.json())
          );
          
          const citationsArrays = await Promise.all(citationPromises);
          const allCitations = citationsArrays.flat();
          
          setCitations(allCitations);
        } catch (error) {
          console.error("Error fetching citations:", error);
        } finally {
          setIsLoadingCitations(false);
        }
      };
      
      fetchCitations();
    }
  }, [debateArguments]);

  // Submit argument mutation
  const submitArgumentMutation = useMutation({
    mutationFn: async ({ side, title, content, stakeAmount }: {
      side: string;
      title: string;
      content: string;
      stakeAmount: number;
    }) => {
      return apiRequest("POST", "/api/arguments", {
        debateId: parseInt(id || "0"),
        userId: currentUser.id,
        title,
        content,
        side,
        stakeAmount,
        isOpeningStatement: false
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`/api/debates/${id}/arguments`] });
      queryClient.invalidateQueries({ queryKey: [`/api/debates/${id}`] });
      
      // Update user balance
      setCurrentUser(prev => ({
        ...prev,
        balance: prev.balance - variables.stakeAmount
      }));
      
      toast({
        title: "Argument submitted",
        description: "Your argument has been submitted for verification.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit argument. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Like argument mutation
  const likeArgumentMutation = useMutation({
    mutationFn: async (argumentId: number) => {
      return apiRequest("POST", `/api/arguments/${argumentId}/like`, {});
    },
    onSuccess: (_data, argumentId) => {
      queryClient.invalidateQueries({ queryKey: [`/api/debates/${id}/arguments`] });
      
      toast({
        title: "Liked",
        description: "You've liked this argument.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to like argument. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmitArgument = (side: string, title: string, content: string, stakeAmount: number) => {
    submitArgumentMutation.mutate({ side, title, content, stakeAmount });
  };

  const handleLikeArgument = (argumentId: number) => {
    likeArgumentMutation.mutate(argumentId);
  };

  const isLoading = isLoadingDebate || isLoadingCreator || isLoadingArguments || isLoadingCitations;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-12 w-1/3 mb-2" />
        <Skeleton className="h-8 w-1/2 mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!debate || !creator) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl text-primary font-bold">Debate not found</h1>
        <p className="text-gray-600">The debate you're looking for doesn't exist or has been removed.</p>
      </div>
    );
  }

  return (
    <div>
      <DebateHeader debate={debate} creator={creator} />
      <DebateInterface
        debate={debate}
        proponentArguments={proponentArguments}
        opponentArguments={opponentArguments}
        citations={citations}
        onSubmitArgument={handleSubmitArgument}
        onLikeArgument={handleLikeArgument}
        currentUser={currentUser}
      />
    </div>
  );
}
