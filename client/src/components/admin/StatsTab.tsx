import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart as BarChartIcon, 
  PieChart as PieChartIcon,
  Share2,
  Download,
  ChevronUp, 
  ChevronDown,
  UserPlus,
  BookOpen,
  MessageSquare,
  Quote
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

// Chart colors
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

// Mock data generator (this would normally come from your API)
const generateMockData = () => {
  return {
    totalUsers: 1250,
    activeUsers: 352,
    newUsers: 48,
    userGrowth: 12.4,
    totalDebates: 286,
    activeDebates: 73,
    newDebates: 15,
    debateGrowth: 8.7,
    totalArguments: 2108,
    newArguments: 124,
    argumentsPerDebate: 7.4,
    totalCitations: 3456,
    citationAccuracy: "72%",
    verifiedCitations: 2489,
    disputedCitations: 632,
    pendingCitations: 335,
    
    // Chart data
    debatesByCategory: [
      { name: "Politics", value: 87 },
      { name: "Science", value: 63 },
      { name: "Ethics", value: 52 },
      { name: "Economics", value: 38 },
      { name: "Technology", value: 34 },
      { name: "Other", value: 12 },
    ],
    
    recentActivity: [
      { date: "Apr 08", users: 12, debates: 3, arguments: 28 },
      { date: "Apr 09", users: 14, debates: 5, arguments: 42 },
      { date: "Apr 10", users: 8, debates: 2, arguments: 23 },
      { date: "Apr 11", users: 11, debates: 4, arguments: 36 },
      { date: "Apr 12", users: 16, debates: 6, arguments: 51 },
      { date: "Apr 13", users: 7, debates: 3, arguments: 19 },
      { date: "Apr 14", users: 13, debates: 5, arguments: 32 },
    ],
    
    sideDistribution: [
      { name: "Proponent", value: 1083 },
      { name: "Opponent", value: 942 },
      { name: "Neutral", value: 83 },
    ],
    
    userEngagement: [
      { name: "1 Debate", value: 425 },
      { name: "2-5 Debates", value: 310 },
      { name: "6-10 Debates", value: 183 },
      { name: "10+ Debates", value: 142 },
    ],
  };
};

interface StatsTabProps {
  stats?: any;
}

export default function StatsTab({ stats }: StatsTabProps) {
  const [timeRange, setTimeRange] = useState("7days");
  
  // Use provided stats or generate mock data
  const data = stats || generateMockData();
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-semibold">Platform Statistics</h3>
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Share2 className="mr-2 h-4 w-4" />
            Share Report
          </Button>
          <Button size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue={timeRange} onValueChange={setTimeRange} className="w-full">
        <TabsList className="grid grid-cols-4 mb-6">
          <TabsTrigger value="7days">Last 7 days</TabsTrigger>
          <TabsTrigger value="30days">Last 30 days</TabsTrigger>
          <TabsTrigger value="90days">Last 90 days</TabsTrigger>
          <TabsTrigger value="all">All time</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">User Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalUsers}</div>
            <div className="flex items-center mt-1">
              <Badge variant={data.userGrowth >= 0 ? "success" : "destructive"} className="flex items-center">
                {data.userGrowth >= 0 ? (
                  <ChevronUp className="mr-1 h-3 w-3" />
                ) : (
                  <ChevronDown className="mr-1 h-3 w-3" />
                )}
                <span>{Math.abs(data.userGrowth)}%</span>
              </Badge>
              <span className="text-xs text-gray-500 ml-2">vs. previous period</span>
            </div>
            <div className="mt-3 flex items-center text-xs text-gray-500">
              <UserPlus className="mr-1 h-3 w-3" />
              <span>{data.newUsers} new users</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Debate Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.activeDebates}</div>
            <div className="flex items-center mt-1">
              <Badge variant={data.debateGrowth >= 0 ? "success" : "destructive"} className="flex items-center">
                {data.debateGrowth >= 0 ? (
                  <ChevronUp className="mr-1 h-3 w-3" />
                ) : (
                  <ChevronDown className="mr-1 h-3 w-3" />
                )}
                <span>{Math.abs(data.debateGrowth)}%</span>
              </Badge>
              <span className="text-xs text-gray-500 ml-2">active debates</span>
            </div>
            <div className="mt-3 flex items-center text-xs text-gray-500">
              <BookOpen className="mr-1 h-3 w-3" />
              <span>{data.totalDebates} total debates</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Arguments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalArguments}</div>
            <div className="flex items-center mt-1">
              <span className="text-xs text-gray-500">
                {data.argumentsPerDebate} arguments per debate
              </span>
            </div>
            <div className="mt-3 flex items-center text-xs text-gray-500">
              <MessageSquare className="mr-1 h-3 w-3" />
              <span>{data.newArguments} new arguments</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Citation Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.citationAccuracy}</div>
            <div className="flex items-center mt-1">
              <span className="text-xs text-gray-500">
                verified citations
              </span>
            </div>
            <div className="mt-3 flex items-center text-xs text-gray-500">
              <Quote className="mr-1 h-3 w-3" />
              <span>{data.totalCitations} total citations</span>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Activity Over Time</CardTitle>
            <CardDescription>User registration and debate creation trends</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.recentActivity}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="users" 
                    stroke="#8884d8" 
                    activeDot={{ r: 8 }} 
                  />
                  <Line type="monotone" dataKey="debates" stroke="#82ca9d" />
                  <Line type="monotone" dataKey="arguments" stroke="#ffc658" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Debate Category Distribution</CardTitle>
            <CardDescription>Popular debate topics and categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.debatesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {data.debatesByCategory.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} debates`, 'Count']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Citation Verification Statistics</CardTitle>
            <CardDescription>Distribution of citation verification outcomes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'Verified', value: data.verifiedCitations },
                    { name: 'Disputed', value: data.disputedCitations },
                    { name: 'Pending', value: data.pendingCitations },
                  ]}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name="Citations" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Side Distribution</CardTitle>
            <CardDescription>Number of arguments made for each debate side</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.sideDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    <Cell fill="#3498db" />
                    <Cell fill="#e74c3c" />
                    <Cell fill="#95a5a6" />
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} arguments`, 'Count']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}