import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useIsCallerAdmin, useGetAllConsultations, useUpdateConsultationStatus, useAddEducationalContent, useDeleteEducationalContent, useGetEducationalContent, useIsStripeConfigured, useSetStripeConfiguration, useGetCurrentTime } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Settings, Users, FileText, CreditCard, Trash2 } from 'lucide-react';
import { Variant_scheduled_cancelled_completed, Variant_video_ebook, Variant_free_paid, type EducationalContent, type StripeConfiguration } from '../backend';
import { ExternalBlob } from '../backend';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: consultations = [] } = useGetAllConsultations();
  const { data: content = [] } = useGetEducationalContent();
  const { data: stripeConfigured } = useIsStripeConfigured();
  const { data: currentTime } = useGetCurrentTime();
  const updateStatus = useUpdateConsultationStatus();
  const addContent = useAddEducationalContent();
  const deleteContent = useDeleteEducationalContent();
  const setStripeConfig = useSetStripeConfiguration();

  const [newContent, setNewContent] = useState({
    title: '',
    description: '',
    category: '',
    type: 'video' as 'video' | 'ebook',
    file: null as File | null,
  });

  const [stripeForm, setStripeForm] = useState({
    secretKey: '',
    allowedCountries: 'US,CA,GB',
  });

  const [uploadProgress, setUploadProgress] = useState(0);

  if (adminLoading) {
    return (
      <div className="container py-20 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-6">You don't have permission to access the admin dashboard</p>
        <Button onClick={() => navigate({ to: '/' })}>Go to Home</Button>
      </div>
    );
  }

  const handleStatusUpdate = async (id: string, status: Variant_scheduled_cancelled_completed) => {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success('Consultation status updated');
    } catch (error) {
      console.error('Status update error:', error);
      toast.error('Failed to update status');
    }
  };

  const handleAddContent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newContent.file) {
      toast.error('Please select a file');
      return;
    }

    try {
      const fileBytes = await newContent.file.arrayBuffer();
      const uint8Array = new Uint8Array(fileBytes);
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      const content: EducationalContent = {
        id: `content-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: newContent.title,
        description: newContent.description,
        category: newContent.category,
        type: newContent.type === 'video' ? Variant_video_ebook.video : Variant_video_ebook.ebook,
        file: blob,
        createdAt: currentTime || BigInt(Date.now() * 1000000),
      };

      await addContent.mutateAsync(content);
      toast.success('Content added successfully');
      setNewContent({ title: '', description: '', category: '', type: 'video', file: null });
      setUploadProgress(0);
    } catch (error) {
      console.error('Add content error:', error);
      toast.error('Failed to add content');
      setUploadProgress(0);
    }
  };

  const handleDeleteContent = async (id: string) => {
    try {
      await deleteContent.mutateAsync(id);
      toast.success('Content deleted');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete content');
    }
  };

  const handleStripeConfig = async (e: React.FormEvent) => {
    e.preventDefault();

    const config: StripeConfiguration = {
      secretKey: stripeForm.secretKey,
      allowedCountries: stripeForm.allowedCountries.split(',').map((c) => c.trim()),
    };

    try {
      await setStripeConfig.mutateAsync(config);
      toast.success('Stripe configured successfully');
    } catch (error) {
      console.error('Stripe config error:', error);
      toast.error('Failed to configure Stripe');
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage consultations, content, and system settings</p>
      </div>

      <Tabs defaultValue="consultations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="consultations" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Consultations
          </TabsTrigger>
          <TabsTrigger value="content" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Content
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="consultations" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">All Consultations</h2>
            <Badge variant="secondary">{consultations.length} Total</Badge>
          </div>

          {consultations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No consultations yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {consultations.map((consultation) => (
                <Card key={consultation.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>
                          {consultation.type === Variant_free_paid.free ? 'Free' : 'Paid'} Consultation
                        </CardTitle>
                        <CardDescription>
                          Scheduled: {formatDate(consultation.scheduledTime)}
                        </CardDescription>
                      </div>
                      <Select
                        value={consultation.status}
                        onValueChange={(value) => handleStatusUpdate(consultation.id, value as Variant_scheduled_cancelled_completed)}
                      >
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={Variant_scheduled_cancelled_completed.scheduled}>Scheduled</SelectItem>
                          <SelectItem value={Variant_scheduled_cancelled_completed.completed}>Completed</SelectItem>
                          <SelectItem value={Variant_scheduled_cancelled_completed.cancelled}>Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Educational Content</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button>Add New Content</Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add Educational Content</DialogTitle>
                  <DialogDescription>Upload a new video or ebook to the library</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddContent} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={newContent.title}
                      onChange={(e) => setNewContent({ ...newContent, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newContent.description}
                      onChange={(e) => setNewContent({ ...newContent, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={newContent.category}
                      onChange={(e) => setNewContent({ ...newContent, category: e.target.value })}
                      placeholder="e.g., Basics, Advanced, Legal"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Select
                      value={newContent.type}
                      onValueChange={(value: 'video' | 'ebook') => setNewContent({ ...newContent, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="video">Video</SelectItem>
                        <SelectItem value="ebook">Ebook</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="file">File</Label>
                    <Input
                      id="file"
                      type="file"
                      accept={newContent.type === 'video' ? 'video/*' : '.pdf'}
                      onChange={(e) => setNewContent({ ...newContent, file: e.target.files?.[0] || null })}
                      required
                    />
                  </div>
                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Uploading...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <Button type="submit" disabled={addContent.isPending || uploadProgress > 0}>
                    {addContent.isPending ? 'Adding...' : 'Add Content'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {content.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No content yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {content.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle>{item.title}</CardTitle>
                        <CardDescription>{item.description}</CardDescription>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary">{item.category}</Badge>
                          <Badge>{item.type}</Badge>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDeleteContent(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Stripe Payment Configuration
              </CardTitle>
              <CardDescription>
                {stripeConfigured ? 'Stripe is configured and ready' : 'Configure Stripe to accept payments'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStripeConfig} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="secretKey">Stripe Secret Key</Label>
                  <Input
                    id="secretKey"
                    type="password"
                    value={stripeForm.secretKey}
                    onChange={(e) => setStripeForm({ ...stripeForm, secretKey: e.target.value })}
                    placeholder="sk_test_..."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="countries">Allowed Countries (comma-separated)</Label>
                  <Input
                    id="countries"
                    value={stripeForm.allowedCountries}
                    onChange={(e) => setStripeForm({ ...stripeForm, allowedCountries: e.target.value })}
                    placeholder="US,CA,GB"
                    required
                  />
                </div>
                <Button type="submit" disabled={setStripeConfig.isPending}>
                  {setStripeConfig.isPending ? 'Saving...' : 'Save Configuration'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
