import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Save, Sliders, Shield, DollarSign, Award, 
  MessageSquare, Quote, Info, Scale, 
  ArrowUpDown, BrainCircuit
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function SettingsTab() {
  const [generalSettings, setGeneralSettings] = useState({
    platformName: "DebateHub",
    publicRegistration: true,
    requireEmailVerification: true,
    moderationEnabled: true,
    aiFactCheckingEnabled: true,
    allowLiveDebates: true,
    maxCitationsPerArgument: 10,
    defaultDebateDuration: 7,
    aiModel: "anthropic-claude",
    aiModerationType: "combined", // human-first, ai-first, combined
  });
  
  const [monetizationSettings, setMonetizationSettings] = useState({
    debateEntryStake: 5,
    minDebateStake: 1,
    maxDebateStake: 100,
    platformFeePercentage: 10,
    allowWithdrawals: true,
    minWithdrawalAmount: 10,
    enableReputationRewards: true,
    reputationPointsPerLike: 5,
    reputationPointsPerVerification: 10,
  });
  
  const { toast } = useToast();
  
  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: any) => {
      return apiRequest("POST", "/api/admin/settings", settings);
    },
    onSuccess: () => {
      toast({
        title: "Settings updated",
        description: "Platform settings have been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update settings",
        variant: "destructive",
      });
    },
  });
  
  const handleSaveGeneralSettings = () => {
    updateSettingsMutation.mutate({ ...generalSettings, type: "general" });
  };
  
  const handleSaveMonetizationSettings = () => {
    updateSettingsMutation.mutate({ ...monetizationSettings, type: "monetization" });
  };
  
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Platform Settings</h3>
      <p className="text-gray-500">Configure platform behavior and features.</p>
      
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid grid-cols-4 w-full md:w-[400px]">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="monetization">Monetization</TabsTrigger>
          <TabsTrigger value="moderation">Moderation</TabsTrigger>
          <TabsTrigger value="ai">AI Settings</TabsTrigger>
        </TabsList>
        
        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Configure basic platform settings and functionality.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <FormLabel>Platform Name</FormLabel>
                    <Input 
                      value={generalSettings.platformName}
                      onChange={(e) => setGeneralSettings({...generalSettings, platformName: e.target.value})}
                    />
                    <p className="text-xs text-gray-500">The name displayed across the platform</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <FormLabel>Public Registration</FormLabel>
                        <p className="text-xs text-gray-500">Allow anyone to register an account</p>
                      </div>
                      <Switch 
                        checked={generalSettings.publicRegistration}
                        onCheckedChange={(checked) => setGeneralSettings({...generalSettings, publicRegistration: checked})}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <FormLabel>Email Verification</FormLabel>
                        <p className="text-xs text-gray-500">Require email verification upon registration</p>
                      </div>
                      <Switch 
                        checked={generalSettings.requireEmailVerification}
                        onCheckedChange={(checked) => setGeneralSettings({...generalSettings, requireEmailVerification: checked})}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FormLabel>Maximum Citations Per Argument</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="w-[200px] text-xs">Limits the number of citations a user can add to a single argument.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[generalSettings.maxCitationsPerArgument]}
                        min={1}
                        max={20}
                        step={1}
                        onValueChange={(value) => setGeneralSettings({...generalSettings, maxCitationsPerArgument: value[0]})}
                        className="flex-1"
                      />
                      <span className="w-8 text-center">{generalSettings.maxCitationsPerArgument}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FormLabel>Default Debate Duration (days)</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="w-[200px] text-xs">The default number of days a debate will remain active before being marked as completed.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[generalSettings.defaultDebateDuration]}
                        min={1}
                        max={30}
                        step={1}
                        onValueChange={(value) => setGeneralSettings({...generalSettings, defaultDebateDuration: value[0]})}
                        className="flex-1"
                      />
                      <span className="w-8 text-center">{generalSettings.defaultDebateDuration}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <FormLabel>Live Debates</FormLabel>
                      <p className="text-xs text-gray-500">Enable live video debate functionality</p>
                    </div>
                    <Switch 
                      checked={generalSettings.allowLiveDebates}
                      onCheckedChange={(checked) => setGeneralSettings({...generalSettings, allowLiveDebates: checked})}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button onClick={handleSaveGeneralSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Monetization Settings */}
        <TabsContent value="monetization">
          <Card>
            <CardHeader>
              <CardTitle>Monetization Settings</CardTitle>
              <CardDescription>
                Configure settings related to stakes, fees, and rewards.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FormLabel>Default Debate Entry Stake ($)</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="w-[200px] text-xs">Default amount users must stake to participate in debates.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-gray-500" />
                      <Input 
                        type="number"
                        value={monetizationSettings.debateEntryStake}
                        onChange={(e) => setMonetizationSettings({...monetizationSettings, debateEntryStake: parseFloat(e.target.value)})}
                        min={0}
                        step={0.5}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FormLabel>Stake Limits</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="w-[200px] text-xs">Minimum and maximum amounts users can stake in debates.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Minimum ($)</p>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-gray-500" />
                          <Input 
                            type="number"
                            value={monetizationSettings.minDebateStake}
                            onChange={(e) => setMonetizationSettings({...monetizationSettings, minDebateStake: parseFloat(e.target.value)})}
                            min={0}
                            step={0.5}
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Maximum ($)</p>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-gray-500" />
                          <Input 
                            type="number"
                            value={monetizationSettings.maxDebateStake}
                            onChange={(e) => setMonetizationSettings({...monetizationSettings, maxDebateStake: parseFloat(e.target.value)})}
                            min={0}
                            step={1}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FormLabel>Platform Fee Percentage</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="w-[200px] text-xs">Percentage fee collected by the platform from stakes and winnings.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[monetizationSettings.platformFeePercentage]}
                        min={0}
                        max={30}
                        step={0.5}
                        onValueChange={(value) => setMonetizationSettings({...monetizationSettings, platformFeePercentage: value[0]})}
                        className="flex-1"
                      />
                      <span className="w-12 text-center">{monetizationSettings.platformFeePercentage}%</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <FormLabel>Allow Withdrawals</FormLabel>
                      <p className="text-xs text-gray-500">Allow users to withdraw their balance</p>
                    </div>
                    <Switch 
                      checked={monetizationSettings.allowWithdrawals}
                      onCheckedChange={(checked) => setMonetizationSettings({...monetizationSettings, allowWithdrawals: checked})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FormLabel>Minimum Withdrawal Amount ($)</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="w-[200px] text-xs">Minimum amount users must have in their balance to request a withdrawal.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-gray-500" />
                      <Input 
                        type="number"
                        value={monetizationSettings.minWithdrawalAmount}
                        onChange={(e) => setMonetizationSettings({...monetizationSettings, minWithdrawalAmount: parseFloat(e.target.value)})}
                        min={0}
                        step={1}
                        disabled={!monetizationSettings.allowWithdrawals}
                      />
                    </div>
                  </div>
                  
                  <div className="pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <FormLabel>Reputation Rewards</FormLabel>
                        <p className="text-xs text-gray-500">Enable reputation-based rewards system</p>
                      </div>
                      <Switch 
                        checked={monetizationSettings.enableReputationRewards}
                        onCheckedChange={(checked) => setMonetizationSettings({...monetizationSettings, enableReputationRewards: checked})}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <FormLabel>Reputation Points per Like</FormLabel>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-4 w-4 text-gray-500" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="w-[200px] text-xs">Number of reputation points awarded when a user's argument receives a like.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[monetizationSettings.reputationPointsPerLike]}
                          min={0}
                          max={20}
                          step={1}
                          onValueChange={(value) => setMonetizationSettings({...monetizationSettings, reputationPointsPerLike: value[0]})}
                          className="flex-1"
                          disabled={!monetizationSettings.enableReputationRewards}
                        />
                        <span className="w-8 text-center">{monetizationSettings.reputationPointsPerLike}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <FormLabel>Reputation Points per Verification</FormLabel>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-4 w-4 text-gray-500" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="w-[200px] text-xs">Number of reputation points awarded when a user's citation is verified as accurate.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[monetizationSettings.reputationPointsPerVerification]}
                          min={0}
                          max={50}
                          step={1}
                          onValueChange={(value) => setMonetizationSettings({...monetizationSettings, reputationPointsPerVerification: value[0]})}
                          className="flex-1"
                          disabled={!monetizationSettings.enableReputationRewards}
                        />
                        <span className="w-8 text-center">{monetizationSettings.reputationPointsPerVerification}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button onClick={handleSaveMonetizationSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Moderation Settings */}
        <TabsContent value="moderation">
          <Card>
            <CardHeader>
              <CardTitle>Moderation Settings</CardTitle>
              <CardDescription>
                Configure content moderation and reporting features.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <FormLabel>Enable Content Moderation</FormLabel>
                  <p className="text-xs text-gray-500">Require moderator approval for user content</p>
                </div>
                <Switch 
                  checked={generalSettings.moderationEnabled}
                  onCheckedChange={(checked) => setGeneralSettings({...generalSettings, moderationEnabled: checked})}
                />
              </div>
              
              <div className="space-y-2">
                <FormLabel>Moderation Approach</FormLabel>
                <Select 
                  value={generalSettings.aiModerationType}
                  onValueChange={(value) => setGeneralSettings({...generalSettings, aiModerationType: value})}
                  disabled={!generalSettings.moderationEnabled}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select approach" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="human-first">Human First (AI assists)</SelectItem>
                    <SelectItem value="ai-first">AI First (Humans review)</SelectItem>
                    <SelectItem value="combined">Combined Approach</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  {generalSettings.aiModerationType === "human-first" 
                    ? "Humans review content first, AI provides suggestions."
                    : generalSettings.aiModerationType === "ai-first"
                      ? "AI approves low-risk content, humans review flagged items."
                      : "AI and humans both evaluate content based on risk level."
                  }
                </p>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <FormLabel>AI Fact Checking</FormLabel>
                  <p className="text-xs text-gray-500">Use AI to verify citation accuracy</p>
                </div>
                <Switch 
                  checked={generalSettings.aiFactCheckingEnabled}
                  onCheckedChange={(checked) => setGeneralSettings({...generalSettings, aiFactCheckingEnabled: checked})}
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button onClick={handleSaveGeneralSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* AI Settings */}
        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle>AI Model Settings</CardTitle>
              <CardDescription>
                Configure AI models and behavior for verification and moderation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <FormLabel>Primary AI Model</FormLabel>
                <Select 
                  value={generalSettings.aiModel}
                  onValueChange={(value) => setGeneralSettings({...generalSettings, aiModel: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select AI model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="anthropic-claude">Claude (Anthropic)</SelectItem>
                    <SelectItem value="openai-gpt4">GPT-4 (OpenAI)</SelectItem>
                    <SelectItem value="combined-models">Combined Models</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  Primary AI model used for fact-checking and moderation.
                  {generalSettings.aiModel === "combined-models" && 
                    " Multiple models will be used for verification, requiring agreement."}
                </p>
              </div>
              
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="advanced">
                  <AccordionTrigger>Advanced AI Settings</AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <FormLabel>Citation Verification Threshold</FormLabel>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-4 w-4 text-gray-500" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="w-[200px] text-xs">Confidence level required for AI to automatically verify a citation.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[85]} // This would typically come from the settings object
                          min={50}
                          max={99}
                          step={1}
                          className="flex-1"
                          // Update state here
                        />
                        <span className="w-12 text-center">85%</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <FormLabel>API Request Timeout (seconds)</FormLabel>
                      </div>
                      <Input 
                        type="number"
                        value={30} // This would typically come from the settings object
                        min={5}
                        max={120}
                        step={1}
                        // Update state here
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <FormLabel>Secondary Verification</FormLabel>
                        <p className="text-xs text-gray-500">Require second model to verify high-risk citations</p>
                      </div>
                      <Switch checked={true} /> {/* This would typically come from the settings object */}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button onClick={handleSaveGeneralSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}