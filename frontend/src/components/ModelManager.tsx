import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

import { 
  Brain, 
  Plus, 
  Settings, 
  Trash2, 
  Edit,
  CheckCircle,
  AlertCircle,
  Zap,
  Globe,
  Server,
  Key
} from "lucide-react";

import { modelsApi, type Model, type ModelProvider, CreateModelRequest } from "@/services/api";
 
interface ModelManagerProps {
  projectId: string;
}

export const ModelManager = ({ projectId }: ModelManagerProps) => {
  const { toast } = useToast();
  
  // Configuration state
  const [configureDialog, setConfigureDialog] = useState({ open: false, provider: null as any });
  const [modelConfigDialog, setModelConfigDialog] = useState({ open: false, model: null as any });
  
  // Form state for both "add" and "edit"
  const [apiKey, setApiKey] = useState("");
  const [apiEndpoint, setApiEndpoint] = useState("");
  const [modelName, setModelName] = useState("");
  const [temperature, setTemperature] = useState("0.7");
  const [modelProvider, setModelProvider] = useState("");
  const [newModelProvider, setNewModelProvider] = useState(""); // For the "Add New Model" tab
  const [isLoading, setIsLoading] = useState(true);
  
  // API: GET /api/v1/models - Load connected models
  const [models, setModels] = useState<Model[]>([]);
  const [providers, setProviders] = useState<ModelProvider[]>([]);

  useEffect(() => {
    loadData();
  }, [projectId]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [modelsData, providersData] = await Promise.all([
        modelsApi.getByProject(projectId),
        modelsApi.getProviders(),
      ]);
      setModels(modelsData);
      setProviders(providersData.map(p => ({...p, icon: getProviderIcon(p.id)})));
    } catch (error) {
      toast({
        title: "Error loading data",
        description: "Could not fetch models and providers.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getProviderIcon = (providerId: string) => {
    switch (providerId) {
      case "openai": return "🤖";
      case "anthropic": return "🧠";
      case "vertex": return "✨";
      default: return "⚡";
    }
  };

  const handleConfigure = (provider: any) => {
    setConfigureDialog({ open: true, provider });
    setApiKey("");
    setApiEndpoint(provider.api_endpoint || "");
  };

  const handleConfigureModel = (model: any) => {
    setModelConfigDialog({ open: true, model });
    setModelName(model.name);
    setApiKey(model.api_key || "");
    setApiEndpoint(model.api_endpoint || ""); 
    setTemperature(model.config?.temperature?.toString() || "0.7");
  };

  const handleSaveModelConfiguration = async () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "API key is required",
        variant: "destructive"
      });
      return;
    }

    // API: PUT /api/v1/models/{model_id}
    try {
      const modelToUpdate = modelConfigDialog.model;
      const updatedModel = await modelsApi.update(modelToUpdate.id, {
        name: modelName,
        api_key: apiKey,
        // end_point is not in ModelUpdate schema
        config: {
          ...modelToUpdate.config,
          temperature: parseFloat(temperature)
        }
      });
      
      setModels(models.map(m => m.id === updatedModel.id ? updatedModel : m));
      toast({
        title: "Model Configuration Updated",
        description: `${updatedModel.name} has been configured successfully`,
      });
      
      setModelConfigDialog({ open: false, model: null });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update model configuration",
        variant: "destructive"
      });
    }
  };

  const handleAddModel = async () => {
    if (!modelName.trim() || !newModelProvider || !apiKey.trim()) {
      toast({ title: "Missing fields", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }

    const payload: CreateModelRequest = {
      name: modelName,
      provider: newModelProvider,
      project_id: projectId,
      api_key: apiKey,
      end_point: apiEndpoint,
      config: { temperature: parseFloat(temperature) },
      is_custom: true, // Assuming models added this way are custom
    };

    try {
      console.log("payload : ", payload);
      const newModel = await modelsApi.create(projectId, payload);
      setModels(prev => [newModel, ...prev]);
      toast({ title: "Model Added", description: `${newModel.name} has been added successfully.` });

      // Reset form
      setModelName("");
      setModelProvider("");
      setApiEndpoint("");
      setApiKey("");
      setTemperature("0.7");
    } catch (error) {
      // toast is handled by api service
    }
  };

  const handleDeleteModel = async (modelId: string) => {
    try {
      await modelsApi.delete(modelId,projectId);
      setModels(models.filter(m => m.id !== modelId));
    } catch (error) {
      // toast is handled by api service
    }
  };
console.log("models : ", models);

  const handleSaveConfiguration = async () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "API key is required",
        variant: "destructive"
      });
      return;
    }



    // API: PUT /api/v1/providers/{provider_id}/config
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update provider configuration status
      const updatedProvider = { ...configureDialog.provider, configured: true };
      
      toast({
        title: "Configuration Saved",
        description: `${configureDialog.provider.name} has been configured successfully`,
      });
      
      setConfigureDialog({ open: false, provider: null });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save configuration",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Brain className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Model Management</h2>
            <p className="text-muted-foreground">Configure and manage your language models</p>
          </div>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Model
        </Button>
      </div>

      <Tabs defaultValue="models" className="space-y-6">
        <TabsList>
          <TabsTrigger value="models">Connected Models</TabsTrigger>
          <TabsTrigger value="add">Add New Model</TabsTrigger>
          <TabsTrigger value="settings">API Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {models.map((model: any) => (
              <Card key={model.id} className="gradient-card">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        {model.type === "cloud" ? (
                          <Globe className="w-5 h-5 text-muted-foreground" />
                        ) : model.type === "local" ? (
                          <Server className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <Zap className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{model.name}</CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <span>{model.provider}</span>
                          {model.status === "connected" ? (
                            <Badge variant="secondary" className="text-xs bg-success/10 text-success border-success/20">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Connected
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="text-xs">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Error
                            </Badge>
                          )}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleConfigureModel(model)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteModel(model.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Evaluations</span>
                        <div className="font-semibold">{model.evaluations}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Active</span>
                        <div className="font-semibold">{model?.is_active ? 'Yes' : 'No'}</div>
                      </div>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Last Used: </span>
                      <span className="font-medium">{new Date(model.updated_at).toLocaleDateString()}</span>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleConfigureModel(model)}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="add" className="space-y-6">
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle>Add New Model</CardTitle>
              <CardDescription>
                Connect a new language model to your evaluation platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="model-name">Model Name</Label>
                  <Input
                    id="model-name"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    placeholder="e.g., My Custom GPT Model"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="provider">Provider</Label>
                  <Select value={newModelProvider} onValueChange={setNewModelProvider}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      {providers.map((provider: any) => (
                        <SelectItem key={provider.id} value={provider.id}>
                          <div className="flex items-center gap-2">
                            <span>{provider.icon}</span>
                            <span>{provider.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="api-endpoint">API Endpoint</Label>
                <Input
                  id="api-endpoint"
                  value={apiEndpoint}
                  onChange={(e) => setApiEndpoint(e.target.value)}
                  placeholder="https://api.example.com/v1/chat/completions"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="api-key">API Key</Label>
                <Input
                  id="api-key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your API key"
                />
              </div>

              <div className="flex gap-3">
                <Button className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Test Connection
                  {/* API: POST /api/v1/models/{model_id}/test */}
                </Button>
                <Button variant="outline" className="flex-1" onClick={handleAddModel}>
                  Add Model
                  {/* API: POST /api/v1/models */}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-card">
            <CardHeader>
              <CardTitle>Quick Setup</CardTitle>
              <CardDescription>
                Popular model configurations for quick setup
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {providers.slice(0, 4).map((provider: any) => (
                  <Button key={provider.id} variant="outline" className="justify-start h-auto p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{provider.icon}</span>
                      <div className="text-left">
                        <div className="font-medium">{provider.name}</div>
                        <div className="text-sm text-muted-foreground">Quick setup</div>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5 text-primary" />
                API Configuration
              </CardTitle>
              <CardDescription>
                Manage API keys and global settings for model providers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {providers.slice(0, 3).map((provider: any) => (
                <div key={provider.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{provider.icon}</span>
                     <div>
                       <h3 className="font-medium">{provider.name}</h3>
                       <p className="text-sm text-muted-foreground">
                         {provider.configured ? "Configured" : "Not configured"}
                       </p>
                     </div>
                  </div>
                   <div className="flex items-center gap-2">
                     {provider.configured ? (
                       <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                         <CheckCircle className="w-3 h-3 mr-1" />
                         Active
                       </Badge>
                     ) : (
                     <Badge variant="outline">Not configured</Badge>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleConfigure(provider)}
                    >
                      Configure
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Configuration Dialog */}
      <Dialog open={configureDialog.open} onOpenChange={(open) => setConfigureDialog({ open, provider: null })}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="text-xl">{configureDialog.provider?.icon}</span>
              Configure {configureDialog.provider?.name}
            </DialogTitle>
            <DialogDescription>
              Set up your API credentials for {configureDialog.provider?.name} integration.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="config-api-key">API Key</Label>
              <Input
                id="config-api-key"
                type="password"
                placeholder="Enter your API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="config-endpoint">API Endpoint</Label>
              <Input
                id="config-endpoint"
                placeholder="API endpoint URL"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setConfigureDialog({ open: false, provider: null })}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveConfiguration}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Model Configuration Dialog */}
      <Dialog open={modelConfigDialog.open} onOpenChange={(open) => setModelConfigDialog({ open, model: null })}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Configure {modelConfigDialog.model?.name}
            </DialogTitle>
            <DialogDescription>
              Update configuration settings for this model.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="model-name">Model Name</Label>
              <Input
                id="model-name"
                placeholder="Model display name"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="model-api-key">API Key</Label>
              <Input
                id="model-api-key"
                type="password"
                placeholder="Enter your API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="model-endpoint">API Endpoint</Label>
              <Input
                id="model-endpoint"
                placeholder="API endpoint URL"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="temperature">Temperature</Label>
                <Input
                  id="temperature"
                  type="number"
                  step="0.1"
                  min="0"
                  max="2"
                  placeholder="0.7"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                />
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setModelConfigDialog({ open: false, model: null })}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveModelConfiguration}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};