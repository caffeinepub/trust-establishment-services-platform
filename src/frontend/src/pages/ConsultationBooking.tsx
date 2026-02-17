import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useBookConsultation, useGetCurrentTime, useCreateCheckoutSession } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import { toast } from 'sonner';
import { Calendar as CalendarIcon, Clock, DollarSign } from 'lucide-react';
import type { Consultation, ShoppingItem } from '../backend';
import { Variant_free_paid, Variant_scheduled_cancelled_completed } from '../backend';

export default function ConsultationBooking() {
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const [consultationType, setConsultationType] = useState<'free' | 'paid'>('free');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const bookConsultation = useBookConsultation();
  const { data: currentTime } = useGetCurrentTime();
  const createCheckout = useCreateCheckoutSession();

  const isAuthenticated = !!identity;

  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please log in to book a consultation');
      await login();
      return;
    }

    if (!selectedDate || !selectedTime) {
      toast.error('Please select a date and time');
      return;
    }

    const scheduledDateTime = new Date(selectedDate);
    const [time, period] = selectedTime.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    scheduledDateTime.setHours(period === 'PM' && hours !== 12 ? hours + 12 : hours === 12 && period === 'AM' ? 0 : hours);
    scheduledDateTime.setMinutes(minutes);

    const consultation: Consultation = {
      id: `consultation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      user: identity.getPrincipal(),
      type: consultationType === 'free' ? Variant_free_paid.free : Variant_free_paid.paid,
      status: Variant_scheduled_cancelled_completed.scheduled,
      scheduledTime: BigInt(scheduledDateTime.getTime() * 1000000),
      createdAt: currentTime || BigInt(Date.now() * 1000000),
      paymentSessionId: undefined,
    };

    try {
      if (consultationType === 'paid') {
        const items: ShoppingItem[] = [
          {
            productName: 'Trust Consultation - Premium',
            productDescription: 'Comprehensive trust establishment consultation with expert guidance',
            priceInCents: BigInt(15000), // $150.00
            quantity: BigInt(1),
            currency: 'usd',
          },
        ];

        const baseUrl = `${window.location.protocol}//${window.location.host}`;
        const session = await createCheckout.mutateAsync({
          items,
          successUrl: `${baseUrl}/payment-success`,
          cancelUrl: `${baseUrl}/payment-failure`,
        });

        consultation.paymentSessionId = session.id;
        await bookConsultation.mutateAsync(consultation);
        window.location.href = session.url;
      } else {
        await bookConsultation.mutateAsync(consultation);
        toast.success('Consultation booked successfully!');
        navigate({ to: '/dashboard' });
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('Failed to book consultation. Please try again.');
    }
  };

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-4">Book Your Consultation</h1>
          <p className="text-lg text-muted-foreground">
            Choose between a free introductory consultation or a comprehensive paid session
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className={consultationType === 'free' ? 'border-primary border-2' : ''}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Free Consultation
              </CardTitle>
              <CardDescription>30-minute introductory session</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                <li>• Overview of trust services</li>
                <li>• Basic questions answered</li>
                <li>• Initial assessment</li>
              </ul>
              <Button
                variant={consultationType === 'free' ? 'default' : 'outline'}
                className="w-full"
                onClick={() => setConsultationType('free')}
              >
                Select Free
              </Button>
            </CardContent>
          </Card>

          <Card className={consultationType === 'paid' ? 'border-primary border-2' : ''}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Premium Consultation
              </CardTitle>
              <CardDescription>90-minute comprehensive session - $150</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                <li>• Detailed trust strategy planning</li>
                <li>• Personalized recommendations</li>
                <li>• Document review</li>
                <li>• Follow-up support included</li>
              </ul>
              <Button
                variant={consultationType === 'paid' ? 'default' : 'outline'}
                className="w-full"
                onClick={() => setConsultationType('paid')}
              >
                Select Premium
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Select Date and Time</CardTitle>
            <CardDescription>Choose your preferred consultation schedule</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Select Date</Label>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date() || date.getDay() === 0 || date.getDay() === 6}
                    className="rounded-md border"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Select Time</Label>
                  <RadioGroup value={selectedTime} onValueChange={setSelectedTime}>
                    <div className="grid grid-cols-2 gap-2">
                      {timeSlots.map((time) => (
                        <div key={time} className="flex items-center space-x-2">
                          <RadioGroupItem value={time} id={time} />
                          <Label htmlFor={time} className="cursor-pointer flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {time}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="button" variant="outline" onClick={() => navigate({ to: '/' })} className="flex-1">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!selectedDate || !selectedTime || bookConsultation.isPending || createCheckout.isPending}
                  className="flex-1"
                >
                  {bookConsultation.isPending || createCheckout.isPending
                    ? 'Processing...'
                    : consultationType === 'paid'
                    ? 'Proceed to Payment'
                    : 'Book Consultation'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
