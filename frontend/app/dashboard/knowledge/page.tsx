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
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL; 

  // Load existing files (this would typically come from an API)
  useEffect(() => {
    // Simulating API call to get existing files
    setTimeout(() => {
      // This is sample data - in a real implementation, you would fetch from your backend
      const sampleFiles: UploadedFile[] = [
        {
          id: "1",
          name: "product-documentation.pdf",
          type: "pdf",
          size: "2.4 MB",
          uploadDate: "2023-05-15",
          chunks: 42,
          status: "complete",
        },
        {
          id: "2",
          name: "customer-faqs.txt",
          type: "txt",
          size: "128 KB",
          uploadDate: "2023-05-20",
          chunks: 15,
          status: "complete",
        },
        {
          id: "3",
          name: "pricing-table.csv",
          type: "csv",
          size: "56 KB",
          uploadDate: "2023-06-01",
          chunks: 8,
          status: "complete",
        },
      ];
      setUploadedFiles(sampleFiles);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter files based on search query
  const filteredFiles = uploadedFiles.filter(file => 
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        // Update the temporary file with real data
        setUploadedFiles(prev => 
          prev.map(f => 
            f.id === tempId 
              ? {
                  ...f,
                  chunks: responseData.chunks || 0,
                  status: "complete" as const,
                }
              : f
          )
        );
        
        toast.success(`File "${file.name}" uploaded and processed successfully`);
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

  // Simulate deleting a file (in a real app, this would call your backend API)
  const handleDeleteFile = (id: string) => {
    // Show confirmation dialog
    if (window.confirm("Are you sure you want to delete this file? This action cannot be undone.")) {
      // In a real app, you would call your API to delete the file from the vector store
      setUploadedFiles(prev => prev.filter(file => file.id !== id));
      toast.success("File removed from knowledge base");
    }
  };

  // Trigger file input click
  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Knowledge Base</h1>
          <p className="text-muted-foreground">
            Manage documents that power your WhatsApp bot's knowledge.
          </p>
        </div>
      </div>

      <Tabs defaultValue="documents" className="space-y-6">
        <TabsList>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
        </TabsList>
        
        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Knowledge Base Documents</CardTitle>
                  <CardDescription>
                    Files that have been processed and added to the bot's knowledge.
                  </CardDescription>
                </div>
                <div className="relative w-[250px]">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search documents..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredFiles.length > 0 ? (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Date Uploaded</TableHead>
                        <TableHead>Chunks</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFiles.map((file) => (
                        <TableRow key={file.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {fileTypeIcons[file.type] || fileTypeIcons.default}
                              <span className="truncate max-w-[200px]">{file.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>{fileTypeNames[file.type] || file.type}</TableCell>
                          <TableCell>{file.size}</TableCell>
                          <TableCell>{file.uploadDate}</TableCell>
                          <TableCell>{file.chunks}</TableCell>
                          <TableCell>
                            {file.status === "processing" ? (
                              <div className="flex items-center text-amber-500">
                                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                <span>Processing</span>
                              </div>
                            ) : file.status === "complete" ? (
                              <div className="flex items-center text-green-500">
                                <Check className="h-4 w-4 mr-1" />
                                <span>Complete</span>
                              </div>
                            ) : (
                              <div className="flex items-center text-red-500">
                                <X className="h-4 w-4 mr-1" />
                                <span>Error</span>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleDeleteFile(file.id)}
                              title="Delete file"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12 border rounded-md">
                  <FilePlus2 className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <h3 className="text-lg font-medium mb-1">No documents found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery 
                      ? "No documents match your search criteria." 
                      : "Upload some documents to enhance your bot's knowledge."}
                  </p>
                  {searchQuery && (
                    <Button 
                      variant="outline" 
                      onClick={() => setSearchQuery("")}
                    >
                      Clear Search
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upload Documents</CardTitle>
              <CardDescription>
                Add new documents to your bot's knowledge base.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border-2 border-dashed p-8 text-center">
                <Input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.txt,.docx,.csv"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
                
                <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center space-y-4">
                  <div className="rounded-full bg-primary/10 p-4">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  <div className="space-y-2 text-center">
                    <h3 className="font-medium">Upload document</h3>
                    <p className="text-sm text-muted-foreground">
                      Drag and drop or click to select a file to upload.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PDF, TXT, DOCX, or CSV files up to 10MB
                    </p>
                  </div>
                  
                  <Button 
                    onClick={handleUploadClick}
                    className="gap-1"
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Select File
                      </>
                    )}
                  </Button>
                </div>
              </div>
              
              {isUploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uploading and processing...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} />
                </div>
              )}
              
              <div className="rounded-md bg-muted p-4 text-sm flex gap-2 items-start">
                <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">How document processing works</p>
                  <ul className="text-muted-foreground list-disc list-inside space-y-1 mt-1">
                    <li>Files are uploaded and processed into smaller chunks</li>
                    <li>Each chunk is analyzed and converted into vector embeddings</li>
                    <li>These embeddings help the bot understand and retrieve information</li>
                    <li>Larger files will take longer to process</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Recently Uploaded</CardTitle>
              <CardDescription>
                Files you've recently added to the knowledge base.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {uploadedFiles.length > 0 ? (
                <div className="space-y-3">
                  {uploadedFiles.slice(0, 3).map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-3 border rounded-md">
                      <div className="flex items-center gap-3">
                        {fileTypeIcons[file.type] || fileTypeIcons.default}
                        <div>
                          <p className="font-medium">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {file.size} • {fileTypeNames[file.type] || file.type}
                          </p>
                        </div>
                      </div>
                      
                      {file.status === "processing" ? (
                        <div className="flex items-center text-amber-500">
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          <span className="text-xs">Processing</span>
                        </div>
                      ) : file.status === "complete" ? (
                        <div className="flex items-center text-green-500">
                          <Check className="h-4 w-4 mr-1" />
                          <span className="text-xs">{file.chunks} chunks created</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-red-500">
                          <X className="h-4 w-4 mr-1" />
                          <span className="text-xs">Processing failed</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  No recently uploaded files
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
} 