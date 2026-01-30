import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Copy,
  Check,
  Share2,
  Loader2,
} from "lucide-react";

export function TeamManagement() {
  const { user } = useAuth();
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("editor");
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Queries & Mutations
  const { data: members, isLoading, refetch } = trpc.team.listTeamMembers.useQuery();
  const inviteMutation = trpc.team.inviteTeamMember.useMutation();
  const removeMutation = trpc.team.removeTeamMember.useMutation();
  const updateRoleMutation = trpc.team.updateTeamMemberRole.useMutation();
  const generateTransferMutation = trpc.team.generateAdminTransferLink.useMutation();

  const handleInvite = async () => {
    if (!inviteEmail) return;
    
    try {
      await inviteMutation.mutateAsync({
        email: inviteEmail,
        role: inviteRole as "editor" | "viewer",
      });
      setInviteEmail("");
      setInviteRole("editor");
      refetch();
    } catch (error) {
      console.error("Failed to invite:", error);
    }
  };

  const handleRemove = async (memberId: number) => {
    if (confirm("Mitarbeiter wirklich entfernen?")) {
      try {
        await removeMutation.mutateAsync({ memberId });
        refetch();
      } catch (error) {
        console.error("Failed to remove:", error);
      }
    }
  };

  const handleUpdateRole = async (memberId: number, newRole: "editor" | "viewer") => {
    try {
      await updateRoleMutation.mutateAsync({ memberId, role: newRole });
      refetch();
    } catch (error) {
      console.error("Failed to update role:", error);
    }
  };

  const handleGenerateTransferLink = async () => {
    try {
      const result = await generateTransferMutation.mutateAsync();
      setCopiedLink(result.transferLink);
      setTimeout(() => setCopiedLink(null), 3000);
    } catch (error) {
      console.error("Failed to generate transfer link:", error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(text);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Zugriff verweigert</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard" className="text-sm text-primary hover:underline">
              ← Zurück zum Dashboard
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg font-semibold">Teamverwaltung</h1>
                <p className="text-sm text-muted-foreground">Mitarbeiter einladen & verwalten</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-6">
        {/* Admin Transfer Section */}
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="text-amber-900">Admin-Übergabe</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-amber-800">
              Generiere einen sicheren Link zur Übergabe der Admin-Rolle an deinen Kunden.
            </p>
            <Button
              onClick={handleGenerateTransferLink}
              disabled={generateTransferMutation.isPending}
              className="w-full"
              variant="outline"
            >
              {generateTransferMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Link wird generiert...
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 mr-2" />
                  Admin-Transfer-Link generieren
                </>
              )}
            </Button>
            {generateTransferMutation.data && (
              <div className="bg-white p-4 rounded-lg border space-y-2">
                <p className="text-xs text-muted-foreground">Gültig für 24 Stunden</p>
                <div className="flex gap-2">
                  <code className="flex-1 text-xs bg-muted p-2 rounded overflow-auto">
                    {generateTransferMutation.data.transferLink}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(generateTransferMutation.data!.transferLink)}
                  >
                    {copiedLink === generateTransferMutation.data.transferLink ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Invite Section */}
        <Card>
          <CardHeader>
            <CardTitle>Mitarbeiter einladen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Input
                placeholder="E-Mail-Adresse"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="editor">Editor (kann Anfragen bearbeiten)</SelectItem>
                  <SelectItem value="viewer">Viewer (nur Ansicht)</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleInvite}
                disabled={!inviteEmail || inviteMutation.isPending}
                className="w-full"
              >
                {inviteMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Wird gesendet...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Einladen
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Team Members List */}
        <Card>
          <CardHeader>
            <CardTitle>Teamkollegen</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : members && members.length > 0 ? (
              <div className="space-y-3">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{member.name || member.email}</p>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          member.invitationStatus === "pending" ? "outline" : "secondary"
                        }
                      >
                        {member.invitationStatus === "pending" ? "Ausstehend" : "Aktiv"}
                      </Badge>
                      {member.invitationStatus === "accepted" && (
                        <Select
                          value={member.role}
                          onValueChange={(value) =>
                            handleUpdateRole(member.id, value as "editor" | "viewer")
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="editor">Editor</SelectItem>
                            <SelectItem value="viewer">Viewer</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRemove(member.id)}
                        disabled={removeMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                Noch keine Mitarbeiter eingeladen
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
