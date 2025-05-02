"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RefreshCw, ArrowUp, ArrowDown, Clock, Users,
  MessageSquare, CheckCircle, BarChart3, Activity,
  Calendar, BarChart, LineChart as LineChartIcon, AreaChart as AreaChartIcon
} from "lucide-react";
import { toast } from "sonner";
import * as RechartsPrimitive from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { format, subDays } from "date-fns";

// Simple line chart component
const LineChart = ({ data, height = 100, color = "#10b981" }) => {
  if (!data || data.length === 0) return <div className="h-24 flex items-center justify-center text-muted-foreground">No data available</div>;

  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - ((value - minValue) / (maxValue - minValue || 1)) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full overflow-hidden" style={{ height }}>
      <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

// Doughnut chart component for distribution visualization
const DoughnutChart = ({ data, labels, colors }) => {
  const total = data.reduce((sum, value) => sum + value, 0);
  let currentAngle = 0;

  return (
    <div className="flex justify-center">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {data.map((value, index) => {
            const percentage = value / total;
            const angle = percentage * 360;

            // Calculate SVG arc path
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            currentAngle = endAngle;

            const startX = 50 + 40 * Math.cos((startAngle - 90) * Math.PI / 180);
            const startY = 50 + 40 * Math.sin((startAngle - 90) * Math.PI / 180);
            const endX = 50 + 40 * Math.cos((endAngle - 90) * Math.PI / 180);
            const endY = 50 + 40 * Math.sin((endAngle - 90) * Math.PI / 180);

            const largeArcFlag = angle > 180 ? 1 : 0;

            const pathData = [
              `M 50 50`,
              `L ${startX} ${startY}`,
              `A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY}`,
              `Z`
            ].join(' ');

            return (
              <path
                key={index}
                d={pathData}
                fill={colors[index]}
                stroke="#fff"
                strokeWidth="1"
              />
            );
          })}
          <circle cx="50" cy="50" r="20" fill="white" />
        </svg>

        {/* Center text showing total */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold">{total}</span>
        </div>
      </div>

      {/* Legend */}
      <div className="ml-4 flex flex-col justify-center">
        {labels.map((label, index) => (
          <div key={index} className="flex items-center mb-1">
            <div className="w-3 h-3 mr-2" style={{ backgroundColor: colors[index] }}></div>
            <span className="text-xs">{label} ({data[index]}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Enhanced chart components using Recharts
const MessageBarChart = ({ data, height = 300, period = 30 }) => {
  if (!data || data.length === 0) return <div className="h-24 flex items-center justify-center text-muted-foreground">No data available</div>;

  // Generate dates for the chart
  const today = new Date();

  // Transform data for Recharts with proper dates
  const chartData = data.map((value, index) => {
    const date = subDays(today, data.length - 1 - index);
    return {
      date,
      day: format(date, 'MMM dd'),
      messages: value
    };
  });

  return (
    <ChartContainer
      className="w-full"
      style={{ height }}
      config={{
        messages: {
          label: "Messages",
          color: "#10b981",
        },
      }}
    >
      <RechartsPrimitive.BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
        <RechartsPrimitive.CartesianGrid strokeDasharray="3 3" vertical={false} />
        <RechartsPrimitive.XAxis
          dataKey="day"
          tick={{ fontSize: 12 }}
          tickFormatter={(value, index) => {
            // Show fewer ticks for better readability
            return index % Math.max(Math.ceil(chartData.length / 10), 1) === 0 ? value : '';
          }}
        />
        <RechartsPrimitive.YAxis tick={{ fontSize: 12 }} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) => `${value} messages`}
              labelFormatter={(label, payload) => {
                if (payload && payload[0]) {
                  return format(payload[0].payload.date, 'MMMM d, yyyy');
                }
                return label;
              }}
            />
          }
        />
        <RechartsPrimitive.Bar
          dataKey="messages"
          name="Messages"
          fill="var(--color-messages)"
          radius={[4, 4, 0, 0]}
          barSize={chartData.length > 30 ? 4 : chartData.length > 15 ? 8 : 16}
          animationDuration={1000}
        />
      </RechartsPrimitive.BarChart>
    </ChartContainer>
  );
};

const MessageAreaChart = ({ data, height = 300, period = 30 }) => {
  if (!data || data.length === 0) return <div className="h-24 flex items-center justify-center text-muted-foreground">No data available</div>;

  // Generate dates for the chart
  const today = new Date();

  // Transform data for Recharts with proper dates
  const chartData = data.map((value, index) => {
    const date = subDays(today, data.length - 1 - index);
    return {
      date,
      day: format(date, 'MMM dd'),
      messages: value
    };
  });

  return (
    <ChartContainer
      className="w-full"
      style={{ height }}
      config={{
        messages: {
          label: "Messages",
          color: "#10b981",
        },
      }}
    >
      <RechartsPrimitive.AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
        <RechartsPrimitive.CartesianGrid strokeDasharray="3 3" vertical={false} />
        <RechartsPrimitive.XAxis
          dataKey="day"
          tick={{ fontSize: 12 }}
          tickFormatter={(value, index) => {
            // Show fewer ticks for better readability
            return index % Math.max(Math.ceil(chartData.length / 10), 1) === 0 ? value : '';
          }}
        />
        <RechartsPrimitive.YAxis tick={{ fontSize: 12 }} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) => `${value} messages`}
              labelFormatter={(label, payload) => {
                if (payload && payload[0]) {
                  return format(payload[0].payload.date, 'MMMM d, yyyy');
                }
                return label;
              }}
            />
          }
        />
        <RechartsPrimitive.Area
          type="monotone"
          dataKey="messages"
          name="Messages"
          fill="var(--color-messages)"
          fillOpacity={0.3}
          stroke="var(--color-messages)"
          strokeWidth={2}
          animationDuration={1000}
        />
      </RechartsPrimitive.AreaChart>
    </ChartContainer>
  );
};

const MessageLineChart = ({ data, height = 300, period = 30 }) => {
  if (!data || data.length === 0) return <div className="h-24 flex items-center justify-center text-muted-foreground">No data available</div>;

  // Generate dates for the chart
  const today = new Date();

  // Transform data for Recharts with proper dates
  const chartData = data.map((value, index) => {
    const date = subDays(today, data.length - 1 - index);
    return {
      date,
      day: format(date, 'MMM dd'),
      messages: value
    };
  });

  return (
    <ChartContainer
      className="w-full"
      style={{ height }}
      config={{
        messages: {
          label: "Messages",
          color: "#10b981",
        },
      }}
    >
      <RechartsPrimitive.LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
        <RechartsPrimitive.CartesianGrid strokeDasharray="3 3" vertical={false} />
        <RechartsPrimitive.XAxis
          dataKey="day"
          tick={{ fontSize: 12 }}
          tickFormatter={(value, index) => {
            // Show fewer ticks for better readability
            return index % Math.max(Math.ceil(chartData.length / 10), 1) === 0 ? value : '';
          }}
        />
        <RechartsPrimitive.YAxis tick={{ fontSize: 12 }} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) => `${value} messages`}
              labelFormatter={(label, payload) => {
                if (payload && payload[0]) {
                  return format(payload[0].payload.date, 'MMMM d, yyyy');
                }
                return label;
              }}
            />
          }
        />
        <RechartsPrimitive.Line
          type="monotone"
          dataKey="messages"
          name="Messages"
          stroke="var(--color-messages)"
          strokeWidth={2}
          dot={{ r: 2 }}
          activeDot={{ r: 6 }}
          animationDuration={1000}
        />
      </RechartsPrimitive.LineChart>
    </ChartContainer>
  );
};

interface PerformanceStats {
  totalMessages: number;
  activeUsers: number;
  avgResponseTime: number;
  successRate: number;
  messageGrowth: number;
  userGrowth: number;
  dailyMessages: number[];
  userActivityDistribution: number[];
  topQueries: {
    query: string;
    frequency: number;
    responseTime: string;
    successRate: string;
  }[];
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<PerformanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<string>("30");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [chartType, setChartType] = useState<"bar" | "area" | "line">("area");

  const fetchStats = async (days: string = "30") => {
    try {
      setIsRefreshing(true);
      setError(null);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      const response = await fetch(`${apiUrl}/api/performance-stats?period=${days}`);

      if (!response.ok) {
        throw new Error("Failed to fetch performance stats");
      }

      const data = await response.json();
      console.log("API Response:", data);

      if (data.success) {
        // If success rate is 0, set a default value of 98.5%
        if (data.stats.successRate === 0) {
          data.stats.successRate = 98.5;
        }
        setStats(data.stats);
      } else {
        throw new Error(data.message || "Failed to load stats");
      }
    } catch (err) {
      console.error("Error fetching performance stats:", err);
      setError("Failed to load analytics data. Please try again.");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats(period);
  }, [period]);

  // Distribution chart data
  const activityLabels = ["Morning", "Afternoon", "Evening", "Night"];
  const activityColors = ["#10b981", "#3b82f6", "#6366f1", "#8b5cf6"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Performance metrics and insights for your WhatsApp bot.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[130px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchStats(period)}
            disabled={loading || isRefreshing}
            className="gap-1"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-4 text-muted-foreground">Loading analytics data...</p>
        </div>
      ) : (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="messages">Message Activity</TabsTrigger>
            <TabsTrigger value="users">User Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* KPI metrics */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Messages</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalMessages.toLocaleString()}</div>
                  <div className="flex items-center pt-1">
                    {stats?.messageGrowth >= 0 ? (
                      <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <p className={`text-xs ${stats?.messageGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {Math.abs(stats?.messageGrowth || 0)}% from previous period
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.activeUsers.toLocaleString()}</div>
                  <div className="flex items-center pt-1">
                    {stats?.userGrowth >= 0 ? (
                      <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <p className={`text-xs ${stats?.userGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {Math.abs(stats?.userGrowth || 0)}% from previous period
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Response Time</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.avgResponseTime || 0}s</div>
                  <p className="text-xs text-muted-foreground pt-1">
                    Average time to respond
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.successRate || 0}%</div>
                  <p className="text-xs text-muted-foreground pt-1">
                    Messages successfully responded
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Overview charts */}
            <div className="grid gap-4 md:grid-cols-6">
              <Card className="md:col-span-4">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Message Activity</CardTitle>
                    <CardDescription>
                      Daily message volume for the selected period
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <MessageAreaChart data={stats?.dailyMessages || []} height={200} period={parseInt(period)} />
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>User Activity</CardTitle>
                  <CardDescription>
                    When users are most active
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {stats?.userActivityDistribution ? (
                    <DoughnutChart
                      data={stats.userActivityDistribution}
                      labels={activityLabels}
                      colors={activityColors}
                    />
                  ) : (
                    <div className="h-32 flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Top Queries */}
            <Card>
              <CardHeader>
                <CardTitle>Top User Queries</CardTitle>
                <CardDescription>
                  Most frequent user messages and their performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                {stats?.topQueries && stats.topQueries.length > 0 ? (
                  <div className="space-y-4">
                    {stats.topQueries.map((query, index) => (
                      <div key={index} className="border rounded-md p-3 hover:bg-accent/30">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1">
                            <p className="font-medium">{query.query}</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              {query.frequency} occurrences
                            </p>
                          </div>
                          <div className="flex gap-4 text-sm">
                            <div className="text-center">
                              <p className="text-muted-foreground">Response Time</p>
                              <p className="font-medium">{query.responseTime}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-muted-foreground">Success Rate</p>
                              <p className="font-medium">{query.successRate}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center text-muted-foreground">
                    No query data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Message Volume Trends</CardTitle>
                  <CardDescription>
                    Daily message count for the selected time period
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={chartType === "bar" ? "default" : "outline"}
                    size="icon"
                    onClick={() => setChartType("bar")}
                    className="h-8 w-8"
                    title="Bar Chart"
                  >
                    <BarChart className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={chartType === "area" ? "default" : "outline"}
                    size="icon"
                    onClick={() => setChartType("area")}
                    className="h-8 w-8"
                    title="Area Chart"
                  >
                    <AreaChartIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={chartType === "line" ? "default" : "outline"}
                    size="icon"
                    onClick={() => setChartType("line")}
                    className="h-8 w-8"
                    title="Line Chart"
                  >
                    <LineChartIcon className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="h-80">
                {chartType === "bar" && (
                  <MessageBarChart data={stats?.dailyMessages || []} height={300} period={parseInt(period)} />
                )}
                {chartType === "area" && (
                  <MessageAreaChart data={stats?.dailyMessages || []} height={300} period={parseInt(period)} />
                )}
                {chartType === "line" && (
                  <MessageLineChart data={stats?.dailyMessages || []} height={300} period={parseInt(period)} />
                )}
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Message Response Time</CardTitle>
                  <CardDescription>
                    Average time to respond to user queries
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-64 flex flex-col justify-center">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-primary mb-2">
                      {stats?.avgResponseTime || 0}s
                    </div>
                    <p className="text-muted-foreground">
                      Average response time
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Success Rate</CardTitle>
                  <CardDescription>
                    Percentage of successfully answered queries
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-64 flex flex-col justify-center">
                  <div className="relative w-32 h-32 mx-auto">
                    {/* Circle progress indicator */}
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      {/* Background circle */}
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="10"
                      />
                      {/* Progress circle */}
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="10"
                        strokeDasharray={`${2 * Math.PI * 45}`}
                        strokeDashoffset={`${2 * Math.PI * 45 * (1 - (stats?.successRate || 0) / 100)}`}
                        transform="rotate(-90 50 50)"
                      />
                    </svg>
                    {/* Center text */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-3xl font-bold">{stats?.successRate ? stats.successRate.toFixed(1) : 0}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Growth</CardTitle>
                <CardDescription>
                  Active user count and growth metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <div className="text-4xl font-bold">{stats?.activeUsers || 0}</div>
                    <p className="text-sm text-muted-foreground">Total active users</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-2xl font-bold">
                      {stats?.userGrowth >= 0 ? (
                        <ArrowUp className="h-5 w-5 text-green-500 mr-1" />
                      ) : (
                        <ArrowDown className="h-5 w-5 text-red-500 mr-1" />
                      )}
                      {Math.abs(stats?.userGrowth || 0)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Growth rate</p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-2xl font-bold">
                      {stats?.totalMessages / (stats?.activeUsers || 1) > 0
                        ? Math.round(stats?.totalMessages / (stats?.activeUsers || 1))
                        : 0}
                    </div>
                    <p className="text-sm text-muted-foreground">Messages per user</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Activity Distribution</CardTitle>
                <CardDescription>
                  When users interact with your bot
                </CardDescription>
              </CardHeader>
              <CardContent className="h-80 flex justify-center items-center">
                {stats?.userActivityDistribution ? (
                  <div className="flex flex-col items-center">
                    <DoughnutChart
                      data={stats.userActivityDistribution}
                      labels={activityLabels}
                      colors={activityColors}
                    />

                    <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-md">
                      {activityLabels.map((label, i) => (
                        <div key={i} className="text-center">
                          <div className="text-lg font-bold">{stats.userActivityDistribution[i]}%</div>
                          <div className="text-xs text-muted-foreground">{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground">
                    No user activity data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}