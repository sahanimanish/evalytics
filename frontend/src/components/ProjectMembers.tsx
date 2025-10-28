import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { UserPlus, Trash2, Mail, Shield, User as UserIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { projectMembersApi } from "@/services/api";
import type { ProjectMember } from "@/types/api";

interface ProjectMembersProps {
  projectId: string;
  currentUserRole?: "viewer" | "editor" | "admin" | "owner";
}

export const ProjectMembers = ({ projectId, currentUserRole = "viewer" }: ProjectMembersProps) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"viewer" | "editor" | "admin">("viewer");
  const [isLoading, setIsLoading] = useState(false);
  
  // Check if current user has admin permissions
  const isAdmin = currentUserRole === "admin" || currentUserRole === "owner";
  
  // Mock members data - replace with real API call
  const [members, setMembers] = useState<ProjectMember[]>([
    {
      id: "1",
      project_id: projectId,
      user_id: "user_1",
      email: "john.doe@example.com",
      full_name: "John Doe",
      role: "admin",
      added_at: "2024-01-10T10:00:00Z",
      added_by: "owner_id"
    }
  ]);

  const handleAddMember = async () => {
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter an email address.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const newMember = await projectMembersApi.add(projectId, { email, role });
      setMembers([...members, newMember]);
      setEmail("");
      setRole("viewer");
      setOpen(false);
      toast({
        title: "Member Added",
        description: `${email} has been added to the project.`
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add member.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string, memberEmail: string) => {
    setIsLoading(true);
    try {
      await projectMembersApi.remove(projectId, memberId);
      setMembers(members.filter(m => m.id !== memberId));
      toast({
        title: "Member Removed",
        description: `${memberEmail} has been removed from the project.`
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to remove member.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: "viewer" | "editor" | "admin") => {
    setIsLoading(true);
    try {
      await projectMembersApi.updateRole(projectId, memberId, newRole);
      setMembers(members.map(m => m.id === memberId ? { ...m, role: newRole } : m));
      toast({
        title: "Role Updated",
        description: "Member role has been updated."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update role.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "editor":
        return "bg-warning/10 text-warning border-warning/20";
      case "viewer":
        return "bg-muted text-muted-foreground border-border";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield className="w-3 h-3" />;
      case "editor":
        return <UserIcon className="w-3 h-3" />;
      case "viewer":
        return <UserIcon className="w-3 h-3" />;
      default:
        return <UserIcon className="w-3 h-3" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="gradient-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-primary" />
                Project Members
              </CardTitle>
              <CardDescription>
                Manage who can access and collaborate on this project
              </CardDescription>
            </div>
            {isAdmin && (
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add Member
                  </Button>
                </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Project Member</DialogTitle>
                  <DialogDescription>
                    Invite a user to collaborate on this project. They will receive an email notification.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="user@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={role} onValueChange={(value: "viewer" | "editor" | "admin") => setRole(value)}>
                      <SelectTrigger id="role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="viewer">
                          <div>
                            <div className="font-medium">Viewer</div>
                            <div className="text-xs text-muted-foreground">Can view project and results</div>
                          </div>
                        </SelectItem>
                        <SelectItem value="editor">
                          <div>
                            <div className="font-medium">Editor</div>
                            <div className="text-xs text-muted-foreground">Can create evaluations and manage datasets</div>
                          </div>
                        </SelectItem>
                        <SelectItem value="admin">
                          <div>
                            <div className="font-medium">Admin</div>
                            <div className="text-xs text-muted-foreground">Full access including member management</div>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddMember} disabled={isLoading}>
                    {isLoading ? "Adding..." : "Add Member"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">{member.full_name}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      {member.email}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {isAdmin ? (
                    <>
                      <Select 
                        value={member.role} 
                        onValueChange={(value: "viewer" | "editor" | "admin") => handleUpdateRole(member.id, value)}
                        disabled={isLoading}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="viewer">Viewer</SelectItem>
                          <SelectItem value="editor">Editor</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <Badge variant="secondary" className={getRoleColor(member.role)}>
                        {getRoleIcon(member.role)}
                        <span className="ml-1 capitalize">{member.role}</span>
                      </Badge>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" disabled={isLoading}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Member</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove {member.email} from this project? 
                              They will lose access to all project data and evaluations.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleRemoveMember(member.id, member.email)}>
                              Remove
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  ) : (
                    <Badge variant="secondary" className={getRoleColor(member.role)}>
                      {getRoleIcon(member.role)}
                      <span className="ml-1 capitalize">{member.role}</span>
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Role Permissions Reference */}
      <Card className="gradient-card">
        <CardHeader>
          <CardTitle className="text-sm">Role Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <Badge variant="secondary" className="bg-muted text-muted-foreground border-border">
                <UserIcon className="w-3 h-3 mr-1" />
                Viewer
              </Badge>
              <p className="text-muted-foreground flex-1">View projects, datasets, and evaluation results</p>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="secondary" className="bg-warning/10 text-warning border-warning/20">
                <UserIcon className="w-3 h-3 mr-1" />
                Editor
              </Badge>
              <p className="text-muted-foreground flex-1">Create and run evaluations, upload and manage datasets</p>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="secondary" className="bg-destructive/10 text-destructive border-destructive/20">
                <Shield className="w-3 h-3 mr-1" />
                Admin
              </Badge>
              <p className="text-muted-foreground flex-1">Full project access, manage members, delete project</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
