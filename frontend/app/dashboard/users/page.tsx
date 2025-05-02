"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  User, Users, RefreshCw, Search, MoreVertical, 
  MessageSquare, Clock, ShieldAlert, ShieldCheck,
  Ban, Check, ChevronRight, MessagesSquare, Bot, Calendar
} from "lucide-react";
import { toast } from "sonner";

interface UserData {
  userId: string;
  status: string;
  messages: number;
  lastActiveTimestamp: string;
  lastActive: string;
  avgResponseTime: string;
  successRate: string;
  firstInteraction: string;
  recentMessages: {
    role: string;
    content: string;
    time: string;
  }[];
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isBlocking, setIsBlocking] = useState(false);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${apiUrl}/api/users`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }
      
      const data = await response.json();
      console.log("API Response:", data.users);
      
      setUsers(data.users || []);
      
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleBlockUser = async (userId: string, currentlyBlocked: boolean) => {
    try {
      setIsBlocking(true);
      
        const response = await fetch(`${apiUrl}/api/users/${userId}/toggle-block`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          blocked: !currentlyBlocked
        }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to update user block status");
      }
      
      const data = await response.json();
      
      if (data.success) {
        toast.success(`User ${currentlyBlocked ? 'unblocked' : 'blocked'} successfully`);
        
        // Update local user data
        setUsers(prevUsers => prevUsers.map(user => 
          user.userId === userId 
            ? { ...user, status: currentlyBlocked ? 'active' : 'blocked' } 
            : user
        ));
        
        // If this is the selected user, update that too
        if (selectedUser?.userId === userId) {
          setSelectedUser(prev => prev ? { 
            ...prev, 
            status: currentlyBlocked ? 'active' : 'blocked' 
          } : null);
        }
      } else {
        throw new Error(data.message || "Failed to update user block status");
      }
    } catch (err) {
      console.error("Error toggling user block status:", err);
      toast.error("Failed to update user. Please try again.");
    } finally {
      setIsBlocking(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    // Apply filters
    let filtered = [...users];
    
    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter(user => user.status === statusFilter);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(user =>
        user.userId.toLowerCase().includes(query)
      );
    }
    
    setFilteredUsers(filtered);
  }, [users, statusFilter, searchQuery]);

  // Format phone number for display
  const formatPhoneNumber = (userId: string) => {
    const phoneNumber = userId.split("@")[0];
    if (phoneNumber.length > 8) {
      // Format international number
      return `+${phoneNumber}`;
    }
    return phoneNumber;
  };

  // Get user activity status color
  const getUserStatusColor = (status: string) => {
    switch (status) {
      case 'blocked':
        return "bg-destructive text-destructive-foreground";
      case 'active':
        return "bg-green-500 text-white";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">
            Manage and monitor users interacting with your bot.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchUsers}
          disabled={loading}
          className="gap-1"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-xs text-muted-foreground">
              Unique WhatsApp contacts
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Users allowed to interact
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Blocked Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.status === 'blocked').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Users restricted from access
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>
            View and manage users who have interacted with your bot.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and filter controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by phone number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                variant={statusFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("all")}
                className="min-w-[80px]"
              >
                All
              </Button>
              <Button 
                variant={statusFilter === "active" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("active")}
                className="min-w-[80px]"
              >
                <ShieldCheck className="h-4 w-4 mr-2" />
                Active
              </Button>
              <Button 
                variant={statusFilter === "blocked" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("blocked")}
                className="min-w-[80px]"
              >
                <ShieldAlert className="h-4 w-4 mr-2" />
                Blocked
              </Button>
            </div>
          </div>

          {/* Users table */}
          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="mt-4 text-muted-foreground">Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No users found</p>
              {(searchQuery || statusFilter !== "all") && (
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[180px]">User</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Messages</TableHead>
                    <TableHead className="text-center">Success Rate</TableHead>
                    <TableHead className="text-center">Response Time</TableHead>
                    <TableHead className="text-right w-[180px]">Last Active</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow 
                      key={user.userId}
                      className="cursor-pointer hover:bg-accent/50"
                      onClick={() => setSelectedUser(user)}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                            <User className="h-4 w-4" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium">{formatPhoneNumber(user.userId)}</span>
                            <span className="text-xs text-muted-foreground">
                              Since {new Date(user.firstInteraction).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getUserStatusColor(user.status)}>
                          {user.status === 'blocked' ? 'Blocked' : 'Active'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {user.messages.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center">
                        {user.successRate}
                      </TableCell>
                      <TableCell className="text-center">
                        {user.avgResponseTime}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {user.lastActive}
                      </TableCell>
                      <TableCell>
                        <div onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => setSelectedUser(user)}
                                className="cursor-pointer"
                              >
                                <User className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => toggleBlockUser(user.userId, user.status === 'blocked')}
                                className="cursor-pointer"
                                disabled={isBlocking}
                              >
                                {user.status === 'blocked' ? (
                                  <>
                                    <Check className="h-4 w-4 mr-2" />
                                    Unblock User
                                  </>
                                ) : (
                                  <>
                                    <Ban className="h-4 w-4 mr-2" />
                                    Block User
                                  </>
                                )}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* User detail dialog */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        {selectedUser && (
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                <span>User Details</span>
                <Badge className={getUserStatusColor(selectedUser.status)}>
                  {selectedUser.status === 'blocked' ? 'Blocked' : 'Active'}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {formatPhoneNumber(selectedUser.userId)}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4">
              <div className="bg-accent/50 rounded-md p-3 flex flex-col">
                <span className="text-xs text-muted-foreground">Messages</span>
                <div className="flex items-center gap-1 mt-1">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  <span className="text-base font-medium">{selectedUser.messages}</span>
                </div>
              </div>
              
              <div className="bg-accent/50 rounded-md p-3 flex flex-col">
                <span className="text-xs text-muted-foreground">Success Rate</span>
                <div className="flex items-center gap-1 mt-1">
                  <Check className="h-4 w-4 text-primary" />
                  <span className="text-base font-medium">{selectedUser.successRate}</span>
                </div>
              </div>
              
              <div className="bg-accent/50 rounded-md p-3 flex flex-col">
                <span className="text-xs text-muted-foreground">Response Time</span>
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="text-base font-medium">{selectedUser.avgResponseTime}</span>
                </div>
              </div>
              
              <div className="bg-accent/50 rounded-md p-3 flex flex-col">
                <span className="text-xs text-muted-foreground">First Interaction</span>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="text-base font-medium">{selectedUser.firstInteraction}</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Recent Conversations</h3>
                <Button 
                  variant={selectedUser.status === 'blocked' ? "outline" : "destructive"}
                  size="sm"
                  onClick={() => toggleBlockUser(selectedUser.userId, selectedUser.status === 'blocked')}
                  disabled={isBlocking}
                >
                  {isBlocking ? (
                    <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  ) : selectedUser.status === 'blocked' ? (
                    <Check className="h-4 w-4 mr-2" />
                  ) : (
                    <Ban className="h-4 w-4 mr-2" />
                  )}
                  {selectedUser.status === 'blocked' ? 'Unblock User' : 'Block User'}
                </Button>
              </div>
              
              {selectedUser.recentMessages.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  No recent messages
                </div>
              ) : (
                <div className="border rounded-md divide-y">
                  {selectedUser.recentMessages.map((message, idx) => (
                    <div key={idx} className="p-3 hover:bg-accent/30">
                      <div className="flex items-center gap-2 mb-1">
                        {message.role === 'user' ? (
                          <>
                            <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center">
                              <User className="h-3 w-3" />
                            </div>
                            <span className="text-sm font-medium">User</span>
                          </>
                        ) : (
                          <>
                            <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                              <Bot className="h-3 w-3 text-primary" />
                            </div>
                            <span className="text-sm font-medium">Bot</span>
                          </>
                        )}
                        <span className="text-xs text-muted-foreground ml-auto">{message.time}</span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 pl-7">
                        {message.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
} 