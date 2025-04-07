import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Award, TrendingUp, Users, DollarSign, CheckCircle, AlertTriangle } from "lucide-react";

export default function Rankings() {
  // Mock data for demonstration
  const topUsers = [
    { id: 1, username: "Robert Chen", verified: 92, reputation: 4.8, earnings: 1250.75 },
    { id: 2, username: "Sarah Miller", verified: 87, reputation: 4.6, earnings: 980.50 },
    { id: 3, username: "David Jones", verified: 85, reputation: 4.5, earnings: 870.25 },
    { id: 4, username: "Emily Thompson", verified: 82, reputation: 4.4, earnings: 760.00 },
    { id: 5, username: "Alex Johnson", verified: 78, reputation: 4.3, earnings: 650.50 },
  ];

  const topDebates = [
    { id: 1, title: "Universal Basic Income would benefit society more than traditional welfare systems", arguments: 42, stake: 1240, verified: 86 },
    { id: 2, title: "Artificial intelligence will create more jobs than it displaces", arguments: 38, stake: 980, verified: 82 },
    { id: 3, title: "Nuclear energy is necessary to combat climate change", arguments: 35, stake: 875, verified: 79 },
    { id: 4, title: "The electoral college should be abolished", arguments: 32, stake: 760, verified: 76 },
    { id: 5, title: "Remote work will become the dominant work arrangement post-pandemic", arguments: 28, stake: 650, verified: 72 },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <Award className="h-8 w-8 text-primary mr-3" />
        <h1 className="text-3xl font-bold text-primary">Rankings & Leaderboards</h1>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="users" className="flex items-center">
            <Users className="h-4 w-4 mr-2" />
            Top Users
          </TabsTrigger>
          <TabsTrigger value="debates" className="flex items-center">
            <TrendingUp className="h-4 w-4 mr-2" />
            Popular Debates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader className="pb-2 bg-primary/5">
              <CardTitle className="text-xl text-primary">Top Debaters by Earnings</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="relative overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="px-4 py-3 font-semibold text-gray-600">Rank</th>
                      <th className="px-4 py-3 font-semibold text-gray-600">User</th>
                      <th className="px-4 py-3 font-semibold text-gray-600">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Verified %
                        </div>
                      </th>
                      <th className="px-4 py-3 font-semibold text-gray-600">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          Reputation
                        </div>
                      </th>
                      <th className="px-4 py-3 font-semibold text-gray-600">
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          Earnings
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topUsers.map((user, index) => (
                      <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-bold text-primary">{index + 1}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{user.username}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                              <div 
                                className="h-full bg-success rounded-full" 
                                style={{ width: `${user.verified}%` }}
                              ></div>
                            </div>
                            <span>{user.verified}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            {Array.from({ length: Math.floor(user.reputation) }).map((_, i) => (
                              <svg key={i} className="w-4 h-4 text-yellow-500 mr-0.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                              </svg>
                            ))}
                            <span className="ml-1">{user.reputation.toFixed(1)}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-secondary">${user.earnings.toFixed(2)}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="debates" className="space-y-4">
          <Card>
            <CardHeader className="pb-2 bg-primary/5">
              <CardTitle className="text-xl text-primary">Most Active Debates</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="relative overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="px-4 py-3 font-semibold text-gray-600">Rank</th>
                      <th className="px-4 py-3 font-semibold text-gray-600">Debate Topic</th>
                      <th className="px-4 py-3 font-semibold text-gray-600">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          Arguments
                        </div>
                      </th>
                      <th className="px-4 py-3 font-semibold text-gray-600">
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          Total Stake
                        </div>
                      </th>
                      <th className="px-4 py-3 font-semibold text-gray-600">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Verified %
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topDebates.map((debate, index) => (
                      <tr key={debate.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-bold text-primary">{index + 1}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium line-clamp-1">{debate.title}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{debate.arguments}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-secondary">${debate.stake.toFixed(2)}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                              <div 
                                className="h-full bg-success rounded-full" 
                                style={{ width: `${debate.verified}%` }}
                              ></div>
                            </div>
                            <span>{debate.verified}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center text-success mb-2">
              <CheckCircle className="h-5 w-5 mr-2" />
              <h3 className="font-bold">Verification Leaders</h3>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">
              Users with the highest percentage of verified arguments.
            </p>
            <div className="space-y-2">
              {topUsers.slice(0, 3).map((user, index) => (
                <div key={user.id} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="mr-2 text-sm font-bold">{index + 1}.</div>
                    <div>{user.username}</div>
                  </div>
                  <div className="font-semibold text-success">{user.verified}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center text-secondary mb-2">
              <DollarSign className="h-5 w-5 mr-2" />
              <h3 className="font-bold">Highest Stakes</h3>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">
              Debates with the most money on the line.
            </p>
            <div className="space-y-2">
              {topDebates.slice(0, 3).map((debate, index) => (
                <div key={debate.id} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="mr-2 text-sm font-bold">{index + 1}.</div>
                    <div className="truncate max-w-[160px]">{debate.title}</div>
                  </div>
                  <div className="font-semibold text-secondary">${debate.stake}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center text-accent mb-2">
              <AlertTriangle className="h-5 w-5 mr-2" />
              <h3 className="font-bold">Most Disputed</h3>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">
              Users with the highest percentage of disputed arguments.
            </p>
            <div className="space-y-2">
              {[
                { username: "Mark Wilson", disputed: 28 },
                { username: "Lisa Garcia", disputed: 24 },
                { username: "Jason Lee", disputed: 19 },
              ].map((user, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="mr-2 text-sm font-bold">{index + 1}.</div>
                    <div>{user.username}</div>
                  </div>
                  <div className="font-semibold text-accent">{user.disputed}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
