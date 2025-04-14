import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Shield, Users, BookOpen, BarChart, MessageSquare, 
  AlertTriangle, Clock, List, Settings, Check
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getQueryFn } from "@/lib/queryClient";

import DebatesTab from "@/components/admin/DebatesTab";
import UsersTab from "@/components/admin/UsersTab";
import ModQueueTab from "@/components/admin/ModQueueTab";
import SettingsTab from "@/components/admin/SettingsTab";
import StatsTab from "@/components/admin/StatsTab";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("debates");
  const [, setLocation] = useLocation();
  
  // Fetch Admin Stats
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/stats'],
    queryFn: getQueryFn<any>({ on401: "throw" }),
    refetchInterval: 60000, // Refresh every minute
  });
  
  // Fetch pending moderation items
  const { data: pendingItems } = useQuery({
    queryKey: ['/api/admin/moderation/pending'],
    queryFn: getQueryFn<any>({ on401: "throw" }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });
  
  useEffect(() => {
    // Check if user is admin, redirect if not
    const checkAdmin = async () => {
      try {
        const response = await fetch('/api/admin/check');
        if (!response.ok) {
          setLocation('/');
        }
      } catch (error) {
        setLocation('/');
      }
    };
    
    checkAdmin();
  }, [setLocation]);
  
  const pendingCount = pendingItems?.length || 0;
  
  return (
    <div className="container mx-auto p-4 pb-24">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-500">Manage your debate platform</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setLocation('/')}>
            View Site
          </Button>
          <Button size="sm">
            <Shield className="mr-2 h-4 w-4" />
            Moderator Guide
          </Button>
        </div>
      </div>

      {/* Dashboard Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Users
            </CardTitle>
            <Users className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
            <p className="text-xs text-gray-500 mt-1">
              {stats?.newUsers || 0} new today
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Active Debates
            </CardTitle>
            <BookOpen className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeDebates || 0}</div>
            <p className="text-xs text-gray-500 mt-1">
              {stats?.totalDebates || 0} total debates
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Moderation
            </CardTitle>
            <AlertTriangle className={`h-4 w-4 ${pendingCount > 0 ? 'text-amber-500' : 'text-gray-500'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${pendingCount > 0 ? 'text-amber-500' : ''}`}>
              {pendingCount}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Needs review
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Citation Accuracy
            </CardTitle>
            <Check className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.citationAccuracy || "0%"}</div>
            <p className="text-xs text-gray-500 mt-1">
              Average verification rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 mb-6">
          <TabsTrigger value="debates" className="flex items-center">
            <BookOpen className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Debates</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center">
            <Users className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Users</span>
          </TabsTrigger>
          <TabsTrigger value="moderation" className="flex items-center">
            <Shield className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Moderation</span>
            {pendingCount > 0 && (
              <span className="ml-1 bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center">
            <BarChart className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Statistics</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center">
            <Settings className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="debates" className="mt-0">
          <DebatesTab />
        </TabsContent>
        
        <TabsContent value="users" className="mt-0">
          <UsersTab />
        </TabsContent>
        
        <TabsContent value="moderation" className="mt-0">
          <ModQueueTab pendingItems={pendingItems || []} />
        </TabsContent>
        
        <TabsContent value="stats" className="mt-0">
          <StatsTab stats={stats} />
        </TabsContent>
        
        <TabsContent value="settings" className="mt-0">
          <SettingsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}