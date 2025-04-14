import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Save, Settings, Shield
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function SettingsTab() {
  const [generalSettings, setGeneralSettings] = useState({
    platformName: "DebateStake",
    publicRegistration: true,
    requireEmailVerification: true,
    moderationEnabled: true,
    aiFactCheckingEnabled: true,
    allowLiveDebates: true,
  });
  
  const [platformSettings, setPlatformSettings] = useState({
    debateEntryStake: 5,
    platformFeePercentage: 10,
    enableReputationRewards: true,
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
  
  const handleSavePlatformSettings = () => {
    updateSettingsMutation.mutate({ ...platformSettings, type: "platform" });
  };
  
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Platform Settings</h3>
      <p className="text-gray-500">Configure platform behavior and features.</p>
      
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid grid-cols-2 w-full md:w-[400px]">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="platform">Platform</TabsTrigger>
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
                    <Label>Platform Name</Label>
                    <Input 
                      value={generalSettings.platformName}
                      onChange={(e) => setGeneralSettings({...generalSettings, platformName: e.target.value})}
                    />
                    <p className="text-xs text-gray-500">The name displayed across the platform</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Public Registration</Label>
                        <p className="text-xs text-gray-500">Allow anyone to register an account</p>
                      </div>
                      <Switch 
                        checked={generalSettings.publicRegistration}
                        onCheckedChange={(checked) => setGeneralSettings({...generalSettings, publicRegistration: checked})}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Email Verification</Label>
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
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Content Moderation</Label>
                      <p className="text-xs text-gray-500">Enable human moderation for user content</p>
                    </div>
                    <Switch 
                      checked={generalSettings.moderationEnabled}
                      onCheckedChange={(checked) => setGeneralSettings({...generalSettings, moderationEnabled: checked})}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>AI Fact Checking</Label>
                      <p className="text-xs text-gray-500">Use AI to verify citation accuracy</p>
                    </div>
                    <Switch 
                      checked={generalSettings.aiFactCheckingEnabled}
                      onCheckedChange={(checked) => setGeneralSettings({...generalSettings, aiFactCheckingEnabled: checked})}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Live Debates</Label>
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
        
        {/* Platform Settings */}
        <TabsContent value="platform">
          <Card>
            <CardHeader>
              <CardTitle>Platform Settings</CardTitle>
              <CardDescription>
                Configure debate stakes and platform fees.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Default Debate Entry Stake ($)</Label>
                    <Input 
                      type="number"
                      value={platformSettings.debateEntryStake}
                      onChange={(e) => setPlatformSettings({...platformSettings, debateEntryStake: parseFloat(e.target.value)})}
                      min={0}
                      step={0.5}
                    />
                    <p className="text-xs text-gray-500">Default amount users must stake to participate in debates</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Platform Fee Percentage (%)</Label>
                    <Input 
                      type="number"
                      value={platformSettings.platformFeePercentage}
                      onChange={(e) => setPlatformSettings({...platformSettings, platformFeePercentage: parseFloat(e.target.value)})}
                      min={0}
                      max={100}
                      step={0.5}
                    />
                    <p className="text-xs text-gray-500">Percentage fee collected by the platform from stakes and winnings</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Reputation Rewards</Label>
                      <p className="text-xs text-gray-500">Enable reputation-based rewards system</p>
                    </div>
                    <Switch 
                      checked={platformSettings.enableReputationRewards}
                      onCheckedChange={(checked) => setPlatformSettings({...platformSettings, enableReputationRewards: checked})}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button onClick={handleSavePlatformSettings}>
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