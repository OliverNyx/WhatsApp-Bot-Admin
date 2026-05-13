"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  Check,
  File,
  FileText,
  FilePlus2,
  FileSpreadsheet,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

// File type icons mapping
const fileTypeIcons: Record<string, React.ReactNode> = {
  pdf: <File className="h-6 w-6 text-red-500" />,
  txt: <FileText className="h-6 w-6 text-blue-500" />,
  docx: <FileText className="h-6 w-6 text-blue-700" />,
  csv: <FileSpreadsheet className="h-6 w-6 text-green-600" />,
  default: <File className="h-6 w-6 text-gray-500" />,
};

// File type display names
const fileTypeNames: Record<string, string> = {
  pdf: "PDF Document",
  txt: "Text File",
  docx: "Word Document",
  csv: "CSV Spreadsheet",
};

interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
  chunks: number;
  status: "processing" | "complete" | "error";
}

export default function KnowledgePage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();

  // Load existing files from the vector store API
  useEffect(() => {
    fetchDocuments();
  }, []);

  // Function to fetch documents from the backend
  const fetchDocuments = async (search?: string) => {
    setIsLoading(true);
    setIsError(false);
    setErrorMessage('');
    
    try {
      if (!apiUrl) {
        const msg =
          "Missing NEXT_PUBLIC_API_URL. Add it to frontend/.env.local (e.g. http://localhost:8000) and restart Next.js.";
        setIsError(true);
        setErrorMessage(msg);
        setUploadedFiles([]);
        return;
      }

      // Default to page 1 with 50 results
      const searchQuery = search ? `&search=${encodeURIComponent(search)}` : '';
      const response = await fetch(`${apiUrl}/api/admin/vector-store/documents?page=1&limit=50${searchQuery}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const msg = errorData.error || `Server error: ${response.status}`;
        setIsError(true);
        setErrorMessage(msg);
        setUploadedFiles([]);
        toast.error(`Error loading documents: ${msg}`);
        return;
      }
      
      const data = await response.json();
      
      if (data.success) {
        setUploadedFiles(data.documents);
      } else {
        const msg = data.error || "Failed to fetch documents";
        setIsError(true);
        setErrorMessage(msg);
        setUploadedFiles([]);
        toast.error(`Error loading documents: ${msg}`);
      }
    } catch (error) {
      // Network failures are expected during local dev when backend is down.
      const errorMsg = error instanceof Error ? error.message : "Unknown error";
      const isNetworkIssue =
        errorMsg === "Failed to fetch" ||
        errorMsg.includes("fetch failed") ||
        errorMsg.includes("NetworkError");
      if (!isNetworkIssue) {
        console.error("Error fetching documents:", error);
      }
      setIsError(true);
      const finalMsg = isNetworkIssue
        ? "Cannot reach backend API. Start backend on port 8000 and confirm NEXT_PUBLIC_API_URL."
        : errorMsg;
      setErrorMessage(finalMsg);
      toast.error(`Error loading documents: ${finalMsg}`);
      // Set empty array to avoid showing dummy data
      setUploadedFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter files based on search query
  // Update to search on server side when user stops typing
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery) {
        fetchDocuments(searchQuery);
      } else if (searchQuery === '') {
        // Only fetch all documents if search query is explicitly empty
        fetchDocuments();
      }
    }, 500); // 500ms delay after typing stops

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // No longer need local filtering since we're using server-side search
  const filteredFiles = uploadedFiles;

  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    
    // Check file type
    const allowedTypes = [".pdf", ".txt", ".docx", ".csv"];
    const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    
    if (!allowedTypes.some(type => type === fileExtension)) {
      toast.error("Invalid file type. Only PDF, TXT, DOCX, and CSV files are allowed.");
      return;
    }
    
    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      toast.error("File is too large. Maximum file size is 10MB.");
      return;
    }
    
    uploadFile(file);
  };

  // Upload file to server
  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      // Add a temporary file entry with "processing" status
      const tempId = Date.now().toString();
      const tempFile: UploadedFile = {
        id: tempId,
        name: file.name,
        type: file.name.split('.').pop() || "unknown",
        size: formatFileSize(file.size),
        uploadDate: new Date().toISOString().split('T')[0],
        chunks: 0,
        status: "processing",
      };
      
      setUploadedFiles(prev => [tempFile, ...prev]);
      
      // Simulating upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);
      
      const response = await fetch(`${apiUrl}/api/admin/vector-store/upload`, {
        method: "POST",
        body: formData,
      });
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to upload file");
      }
      
      const responseData = await response.json();
      
      if (responseData.success) {
        // Instead of updating the temporary record, fetch the actual records from the server
        toast.success(`File "${file.name}" uploaded and processed successfully`);
        // Add a small delay to ensure the backend has fully processed the file
        setTimeout(() => {
          fetchDocuments();
        }, 500);
      } else {
        throw new Error(responseData.error || "Failed to process file");
      }
    } catch (error) {
      console.error("Upload error:", error);
      
      // Update the status of the temporary file to "error"
      setUploadedFiles(prev => 
        prev.map(f => 
          f.id === Date.now().toString() 
            ? { ...f, status: "error" as const }
            : f
        )
      );
      
      toast.error(`Error uploading file: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Format file size in human-readable format
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Delete a file and all its chunks
  const handleDeleteFile = async (id: string) => {
    // Show confirmation dialog
    if (window.confirm("Are you sure you want to delete this file? This action cannot be undone.")) {
      try {
        setIsLoading(true);
        const response = await fetch(`${apiUrl}/api/admin/vector-store/documents/${id}`, {
          method: 'DELETE',
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to delete file");
        }
        
        // Remove file from state
        setUploadedFiles(prev => prev.filter(file => file.id !== id));
        
        // Show success message with additional information if available
        const message = data.deletedCount 
          ? `File removed with ${data.deletedCount} chunks deleted` 
          : "File removed from knowledge base";
          
        toast.success(message);
        
        // Refresh the document list to ensure UI is in sync with backend
        await fetchDocuments();
      } catch (error) {
        console.error("Delete error:", error);
        toast.error(`Error deleting file: ${error instanceof Error ? error.message : "Unknown error"}`);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Trigger file input click
  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="space-y-6 p-6 pb-16">
      <div className="space-y-0.5">
        <h2 className="text-3xl font-bold tracking-tight">Knowledge Base</h2>
          <p className="text-muted-foreground">
          Manage the documents your WhatsApp bot can use for answering questions.
          </p>
      </div>

      {/* Knowledge Base Management Tabs */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent rounded-2xl blur-3xl opacity-50 -z-10"></div>
        <Tabs defaultValue="documents" className="w-full">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <TabsList className="bg-background/30 backdrop-blur-md border border-white/10">
              <TabsTrigger value="documents" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileText className="h-4 w-4 mr-2" />
                Documents
              </TabsTrigger>
              <TabsTrigger value="statistics" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <RefreshCw className="h-4 w-4 mr-2" />
                Status
              </TabsTrigger>
        </TabsList>
        
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search documents..."
                className="pl-9 bg-background/30 backdrop-blur-md border-white/10 focus-visible:ring-primary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
            </div>
          </div>
          
          <TabsContent value="documents" className="mt-0 space-y-4">
            <div className="flex flex-col space-y-4">
              {/* Upload Card */}
              <Card className="border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <Upload className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Upload Documents</CardTitle>
                      <CardDescription>
                        Upload PDF, TXT, DOCX, or CSV files (max 10MB)
                      </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
                  <div className="flex flex-col space-y-4">
                    {isUploading && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} className="h-2 bg-white/10" />
                      </div>
                    )}
                    
                    <div className="relative">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept=".pdf,.txt,.docx,.csv"
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={isUploading}
                      />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Button
                          onClick={handleUploadClick}
                          className="flex gap-2 bg-primary hover:bg-primary/90 transition-colors"
                          disabled={isUploading}
                        >
                          {isUploading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FilePlus2 className="h-4 w-4" />
                          )}
                          {isUploading ? "Uploading..." : "Select Document"}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => fetchDocuments()}
                          className="flex gap-2 bg-background/30 backdrop-blur-md border-white/10 hover:bg-white/10"
                          disabled={isLoading}
                        >
                          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                          Refresh List
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Documents List */}
              <Card className="border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Your Documents</CardTitle>
                      <CardDescription>
                        {filteredFiles.length} document{filteredFiles.length !== 1 ? 's' : ''} in your knowledge base
                      </CardDescription>
                </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {isError ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                      <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                        <AlertCircle className="h-6 w-6 text-destructive" />
                      </div>
                      <h3 className="text-lg font-medium mb-1">Failed to load documents</h3>
                      <p className="text-muted-foreground max-w-md mb-4">
                        {errorMessage || "There was an error loading your documents. Please try again later."}
                  </p>
                    <Button 
                        variant="outline"
                      onClick={() => fetchDocuments()} 
                        className="gap-2 bg-background/30 backdrop-blur-md border-white/10 hover:bg-white/10"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Try Again
                    </Button>
                    </div>
                  ) : isLoading ? (
                    <div className="flex flex-col items-center justify-center p-8">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <Loader2 className="h-6 w-6 text-primary animate-spin" />
                      </div>
                      <p className="text-muted-foreground">Loading your documents...</p>
                    </div>
                  ) : filteredFiles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <FilePlus2 className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="text-lg font-medium mb-1">No documents found</h3>
                      <p className="text-muted-foreground max-w-md mb-4">
                        {searchQuery ? `No documents matching "${searchQuery}" were found.` : "You haven't uploaded any documents yet."}
                      </p>
                      {searchQuery ? (
                        <Button
                          variant="outline"
                          onClick={() => setSearchQuery("")}
                          className="gap-2 bg-background/30 backdrop-blur-md border-white/10 hover:bg-white/10"
                        >
                          <X className="h-4 w-4" />
                          Clear Search
                        </Button>
                      ) : (
                        <Button
                          onClick={handleUploadClick}
                          className="gap-2 bg-primary hover:bg-primary/90 transition-colors"
                        >
                          <FilePlus2 className="h-4 w-4" />
                          Upload Your First Document
                    </Button>
                      )}
                  </div>
                  ) : (
                    <div className="overflow-hidden rounded-md border border-white/10">
                  <Table>
                        <TableHeader className="bg-white/5">
                          <TableRow className="hover:bg-white/5 border-white/10">
                            <TableHead className="w-12"></TableHead>
                            <TableHead>Document</TableHead>
                            <TableHead className="hidden md:table-cell">Type</TableHead>
                            <TableHead className="hidden md:table-cell">Size</TableHead>
                            <TableHead className="hidden lg:table-cell">Date</TableHead>
                            <TableHead className="hidden lg:table-cell">Chunks</TableHead>
                            <TableHead className="hidden md:table-cell">Status</TableHead>
                            <TableHead className="w-12"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFiles.map((file) => (
                            <TableRow key={file.id} className="hover:bg-white/5 border-white/10 group">
                              <TableCell className="p-0 pl-4">
                                <div className="w-8 h-8 flex items-center justify-center">
                                  {fileTypeIcons[file.type] || fileTypeIcons.default}
                                </div>
                              </TableCell>
                          <TableCell className="font-medium">
                                <div className="max-w-[200px] truncate">
                                  {file.name}
                            </div>
                          </TableCell>
                              <TableCell className="hidden md:table-cell text-muted-foreground">
                                {fileTypeNames[file.type] || file.type.toUpperCase()}
                              </TableCell>
                              <TableCell className="hidden md:table-cell text-muted-foreground">
                                {file.size}
                              </TableCell>
                              <TableCell className="hidden lg:table-cell text-muted-foreground">
                                {file.uploadDate}
                              </TableCell>
                              <TableCell className="hidden lg:table-cell text-muted-foreground">
                                {file.chunks}
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                            {file.status === "processing" ? (
                                  <div className="flex items-center gap-1.5">
                                    <Loader2 className="h-3.5 w-3.5 text-amber-500 animate-spin" />
                                    <span className="text-amber-500">Processing</span>
                              </div>
                            ) : file.status === "complete" ? (
                                  <div className="flex items-center gap-1.5">
                                    <Check className="h-3.5 w-3.5 text-green-500" />
                                    <span className="text-green-500">Ready</span>
                              </div>
                            ) : (
                                  <div className="flex items-center gap-1.5">
                                    <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                                    <span className="text-destructive">Error</span>
                              </div>
                            )}
                          </TableCell>
                              <TableCell className="text-right pr-4">
                            <Button
                                  variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteFile(file.id)}
                                  disabled={isUploading}
                                  className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 bg-white/5 hover:bg-destructive/10 hover:text-destructive"
                            >
                                  <Trash2 className="h-4 w-4" />
                                  <span className="sr-only">Delete</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
            </div>
        </TabsContent>
        
          <TabsContent value="statistics" className="mt-0">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border border-white/10 bg-white/5 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Documents</CardTitle>
            </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">{filteredFiles.filter(f => f.status === "complete").length}</div>
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-primary" />
                  </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-white/10 bg-white/5 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Chunks Processed</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">
                      {filteredFiles.reduce((total, file) => total + file.chunks, 0)}
                    </div>
                    <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-white/10 bg-white/5 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Processing Documents</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">{filteredFiles.filter(f => f.status === "processing").length}</div>
                    <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                      <Loader2 className="h-6 w-6 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
          
      {/* Guide Card */}
      <Card className="border border-white/10 bg-white/5 backdrop-blur-sm">
            <CardHeader>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Document Knowledge Tips</CardTitle>
              <CardDescription>
                Make the most of your bot's knowledge base
              </CardDescription>
                        </div>
                      </div>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <h4 className="font-medium">Preparing Documents</h4>
            <ul className="space-y-2 text-sm list-disc pl-5 text-muted-foreground">
              <li>Use clear, well-structured content with headings and sections</li>
              <li>Break large documents into smaller, topic-focused files</li>
              <li>Include important keywords that users might search for</li>
              <li>Keep information factual and concise for better retrieval</li>
            </ul>
                      </div>
                      
          <div className="space-y-4">
            <h4 className="font-medium">Best Practices</h4>
            <ul className="space-y-2 text-sm list-disc pl-5 text-muted-foreground">
              <li>Regularly update documents with the latest information</li>
              <li>Remove outdated documents to prevent incorrect answers</li>
              <li>Test your bot with questions after adding new documents</li>
              <li>Organize related information in separate documents for better results</li>
            </ul>
                        </div>
        </CardContent>
        <CardFooter className="border-t border-white/10 bg-white/2 backdrop-blur-sm flex justify-between">
          <div className="text-sm text-muted-foreground">
            Have questions about knowledge management?
                        </div>
          <Link href="/dashboard/help">
            <Button variant="link" className="gap-1 px-0 text-primary">
              View Knowledge Base Guide
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="ml-1 h-3 w-3"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Button>
          </Link>
        </CardFooter>
          </Card>
    </div>
  );
} 