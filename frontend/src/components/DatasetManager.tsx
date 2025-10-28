import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { Upload, Database, FileText, Download, Edit, Eye, Calendar, BarChart3, Loader2, CheckCircle2, AlertCircle, RefreshCw, HardDrive, FileCheck } from "lucide-react";
//import { datasetsApi, type Dataset } from "@/lib/mockApi";
import { datasetsApi , type Dataset} from "@/services/api";

interface DatasetManagerProps {
  projectId: string;
}

export const DatasetManager = ({ projectId }: DatasetManagerProps) => {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [uploadForm, setUploadForm] = useState({
    name: "",
    description: ""
  });
  const [downloadingDataset, setDownloadingDataset] = useState<string | null>(null);

  useEffect(() => {
    loadDatasets();
  }, [projectId]);

  // API: GET /api/v1/projects/{project_id}/datasets
  const loadDatasets = async () => {
    try {
      setIsLoading(true);
      const data = await datasetsApi.getByProject(projectId);
      setDatasets(data);
    } catch (error) {
      console.error('Failed to load datasets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!uploadForm.name) {
        setUploadForm(prev => ({ ...prev, name: file.name.replace(/\.[^/.]+$/, "") }));
      }
    }
  };

  // API: POST /api/v1/projects/{project_id}/datasets
  const handleUploadDataset = async () => {
    if (!selectedFile || !uploadForm.name.trim()) return;

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 15, 90));
      }, 200);

      const newDataset = await datasetsApi.upload(
        projectId,
        selectedFile,
        uploadForm.name,
        uploadForm.description
      );

      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setDatasets(prev => [newDataset, ...prev]);
      setIsUploadDialogOpen(false);
      setSelectedFile(null);
      setUploadForm({ name: "", description: "" });
    } catch (error) {
      console.error('Failed to upload dataset:', error);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ready":
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case "processing":
        return <RefreshCw className="w-4 h-4 text-warning animate-spin" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Database className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ready":
        return "bg-success/10 text-success border-success/20";
      case "processing":
        return "bg-warning/10 text-warning border-warning/20";
      case "updating_results":
        return "bg-info/10 text-info border-info/20";
      case "error":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "";
    }
  };

  // API: GET /api/v1/datasets/{dataset_id}/download
  const handleDownloadDataset = async (datasetId: string, type: 'original' | 'processed' = 'processed') => {
    try {
      setDownloadingDataset(datasetId);
      const data = await datasetsApi.download(datasetId, type);
      
      // Create blob URL
      const url = window.URL.createObjectURL(data);
      const filename = type === 'processed' ? `dataset_${datasetId}_processed.csv` : `dataset_${datasetId}_original.csv`;

      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Download Started",
        description: `${filename} is being downloaded.`,
      });
    } catch (error) {
      console.error('Download failed:', error);
      toast({
        title: "Download Failed",
        description: "Unable to download the dataset file.",
        variant: "destructive"
      });
    } finally {
      setDownloadingDataset(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-glow">
              <Database className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Datasets</h1>
              <p className="text-muted-foreground">Manage test datasets for evaluation</p>
            </div>
          </div>
        </div>

        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg hover:shadow-glow transition-all duration-300">
              <Upload className="w-4 h-4 mr-2" />
              Upload Dataset
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Upload New Dataset</DialogTitle>
              <DialogDescription>
                Add a new dataset to this project for evaluation
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dataset-name">Dataset Name</Label>
                <Input
                  id="dataset-name"
                  placeholder="e.g., Customer Reviews Q1 2024"
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="dataset-description">Description</Label>
                <Textarea
                  id="dataset-description"
                  placeholder="Describe the dataset contents and purpose..."
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataset-file">Dataset File</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                  <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <div className="text-sm text-muted-foreground mb-3">
                    {selectedFile ? (
                      <div className="flex items-center gap-2 justify-center">
                        <FileText className="w-4 h-4" />
                        <span className="font-medium">{selectedFile.name}</span>
                      </div>
                    ) : (
                      "Upload CSV or Excel file"
                    )}
                  </div>
                  <input
                    id="dataset-file"
                    type="file"
                    accept=".csv,.xlsx,.xls,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("dataset-file")?.click()}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Choose File
                  </Button>
                </div>
              </div>

              {isUploading && (
                <div className="space-y-2">
                  <Label>Upload Progress</Label>
                  <Progress value={uploadProgress} className="w-full" />
                  <div className="text-sm text-muted-foreground text-center">
                    {uploadProgress}% uploaded
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={handleUploadDataset} 
                  className="flex-1"
                  disabled={!uploadForm.name || !selectedFile || isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Dataset
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsUploadDialogOpen(false)} 
                  className="flex-1"
                  disabled={isUploading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Datasets Overview */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="gradient-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Database className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{datasets.length}</div>
                  <div className="text-sm text-muted-foreground">Total Datasets</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-success" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">
                    {datasets.reduce((sum, ds) => sum + ds.row_count, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Rows</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">
                    {datasets.filter(ds => ds.status === "ready").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Ready for Use</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Dataset List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="gradient-card">
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-4" />
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {datasets.map((dataset) => (
            <Card key={dataset.id} className="gradient-card group hover:scale-[1.02] transition-all duration-300">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {dataset.name}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={getStatusColor(dataset.status)}>
                        {getStatusIcon(dataset.status)}
                        {dataset.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {dataset.file_type}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Eye className="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Edit className="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Download className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {dataset.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <BarChart3 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{dataset.row_count.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Rows</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-info/10 flex items-center justify-center">
                      <HardDrive className="w-4 h-4 text-info" />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{(dataset.file_size / 1024).toFixed(1)}KB</div>
                      <div className="text-xs text-muted-foreground">File Size</div>
                    </div>
                  </div>
                </div>

                {dataset.has_evaluation_results && (
                  <div className="mt-3 p-3 bg-success/5 border border-success/20 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-success">
                      <FileCheck className="w-4 h-4" />
                      <span className="font-medium">Evaluation Results Available</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Last updated: {dataset.last_evaluation_update ? new Date(dataset.last_evaluation_update).toLocaleDateString() : 'Unknown'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Columns: {dataset.processed_columns?.length || dataset.original_columns.length} ({(dataset.processed_columns?.length || 0) - dataset.original_columns.length} added)
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-2 border-t border-border">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                  <div className="flex gap-1 flex-1">
                    {dataset.has_evaluation_results && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleDownloadDataset(dataset.id, 'processed')}
                        disabled={downloadingDataset === dataset.id}
                      >
                        {downloadingDataset === dataset.id ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <FileCheck className="w-4 h-4 mr-2" />
                        )}
                        Results
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleDownloadDataset(dataset.id, 'original')}
                      disabled={downloadingDataset === dataset.id}
                    >
                      {downloadingDataset === dataset.id ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Original
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Upload Dataset Card */}
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer transition-all duration-300 hover:scale-[1.02] border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 hover:shadow-glow group">
                <CardContent className="flex flex-col items-center justify-center h-full min-h-[280px] text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary-glow/20 flex items-center justify-center group-hover:from-primary/30 group-hover:to-primary-glow/30 transition-all duration-300">
                    <Upload className="w-8 h-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      Upload Dataset
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Add new test data for evaluation
                    </p>
                  </div>
                </CardContent>
              </Card>
            </DialogTrigger>
          </Dialog>
        </div>
      )}
    </div>
  );
};