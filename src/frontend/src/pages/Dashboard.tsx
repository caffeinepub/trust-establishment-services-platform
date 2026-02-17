import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetUserConsultations, useGetClientProgress } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, FileText, TrendingUp, Clock } from 'lucide-react';
import { Variant_scheduled_cancelled_completed, Variant_free_paid } from '../backend';

export default function Dashboard() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: consultations = [] } = useGetUserConsultations();
  const { data: progress = [] } = useGetClientProgress();

  if (!identity) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-3xl font-bold mb-4">Please log in to view your dashboard</h1>
        <Button onClick={() => navigate({ to: '/' })}>Go to Home</Button>
      </div>
    );
  }

  const getStatusBadge = (status: Variant_scheduled_cancelled_completed) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      scheduled: 'default',
      completed: 'secondary',
      cancelled: 'destructive',
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Welcome back, {userProfile?.name || 'User'}!</h1>
        <p className="text-muted-foreground">Manage your consultations and track your trust establishment progress</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Consultations</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{consultations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {consultations.filter((c) => c.status === Variant_scheduled_cancelled_completed.scheduled).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="consultations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="consultations">Consultations</TabsTrigger>
          <TabsTrigger value="progress">Progress Tracking</TabsTrigger>
        </TabsList>

        <TabsContent value="consultations" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Your Consultations</h2>
            <Button onClick={() => navigate({ to: '/book-consultation' })}>Book New Consultation</Button>
          </div>

          {consultations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">You haven't booked any consultations yet</p>
                <Button onClick={() => navigate({ to: '/book-consultation' })}>Book Your First Consultation</Button>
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
                          {consultation.type === Variant_free_paid.free ? 'Free Consultation' : 'Paid Consultation'}
                        </CardTitle>
                        <CardDescription>Scheduled for {formatDate(consultation.scheduledTime)}</CardDescription>
                      </div>
                      {getStatusBadge(consultation.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Booked on {formatDate(consultation.createdAt)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <h2 className="text-2xl font-bold">Trust Establishment Progress</h2>

          {progress.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No progress records yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {progress.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle>Trust Establishment Progress</CardTitle>
                    <CardDescription>Last updated: {formatDate(item.lastUpdated)}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-2">Current Status:</p>
                      <Badge>{item.status}</Badge>
                    </div>
                    {item.milestones.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Milestones:</p>
                        <ul className="space-y-2">
                          {item.milestones.map((milestone, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="text-primary">✓</span>
                              <span className="text-sm text-muted-foreground">{milestone}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
