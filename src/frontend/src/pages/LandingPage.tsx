import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGetTestimonials } from '../hooks/useQueries';
import { Shield, Users, FileText, TrendingUp, CheckCircle, ArrowRight } from 'lucide-react';
import { SiFacebook, SiLinkedin, SiX } from 'react-icons/si';

export default function LandingPage() {
  const navigate = useNavigate();
  const { data: testimonials = [] } = useGetTestimonials();

  const features = [
    {
      icon: Shield,
      title: 'Asset Protection',
      description: 'Safeguard your wealth and assets for future generations with comprehensive trust solutions.',
    },
    {
      icon: Users,
      title: 'Family Legacy',
      description: 'Create a lasting legacy that protects your family\'s interests and values.',
    },
    {
      icon: FileText,
      title: 'Legal Compliance',
      description: 'Ensure all trust documents meet current legal requirements and regulations.',
    },
    {
      icon: TrendingUp,
      title: 'Tax Optimization',
      description: 'Maximize tax benefits while maintaining full control of your assets.',
    },
  ];

  const benefits = [
    'Personalized trust strategies tailored to your needs',
    'Expert guidance through every step of the process',
    'Comprehensive educational resources and materials',
    'Ongoing support and progress tracking',
    'Flexible consultation options (free and paid)',
  ];

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = 'Check out these professional trust establishment services!';

  const handleShare = (platform: string) => {
    let url = '';
    switch (platform) {
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'x':
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
        break;
    }
    if (url) window.open(url, '_blank', 'width=600,height=400');
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="container relative py-20 md:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Badge className="w-fit">Professional Trust Services</Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                Secure Your Legacy with Expert Trust Establishment
              </h1>
              <p className="text-lg text-muted-foreground">
                Protect your assets, provide for your family, and create a lasting legacy with our comprehensive trust establishment services.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" onClick={() => navigate({ to: '/book-consultation' })}>
                  Schedule Free Consultation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate({ to: '/education' })}>
                  Learn More
                </Button>
              </div>
              <div className="flex items-center gap-4 pt-4">
                <span className="text-sm text-muted-foreground">Share:</span>
                <button
                  onClick={() => handleShare('facebook')}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Share on Facebook"
                >
                  <SiFacebook className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleShare('linkedin')}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <SiLinkedin className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleShare('x')}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Share on X"
                >
                  <SiX className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/hero-trust-services.dim_1200x600.jpg"
                alt="Trust Services"
                className="rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Comprehensive Trust Solutions</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We provide end-to-end trust establishment services tailored to your unique needs
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-primary transition-colors">
                <CardHeader>
                  <feature.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="/assets/generated/trust-process-infographic.dim_1000x800.jpg"
                alt="Trust Process"
                className="rounded-lg shadow-xl"
              />
            </div>
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">Why Choose Our Services?</h2>
              <p className="text-lg text-muted-foreground">
                We combine expertise, personalized service, and cutting-edge technology to deliver exceptional trust establishment solutions.
              </p>
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </li>
                ))}
              </ul>
              <Button size="lg" onClick={() => navigate({ to: '/book-consultation' })}>
                Get Started Today
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      {testimonials.length > 0 && (
        <section className="py-20 bg-muted/50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Clients Say</h2>
              <p className="text-lg text-muted-foreground">
                Trusted by families and individuals nationwide
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.slice(0, 3).map((testimonial) => (
                <Card key={testimonial.id}>
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <img
                        src="/assets/generated/testimonial-placeholder.dim_200x200.jpg"
                        alt="Client"
                        className="h-12 w-12 rounded-full"
                      />
                      <div>
                        <CardTitle className="text-base">Client</CardTitle>
                        <div className="flex gap-1 mt-1">
                          {Array.from({ length: Number(testimonial.rating) }).map((_, i) => (
                            <span key={i} className="text-yellow-500">★</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{testimonial.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-2">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Secure Your Family's Future?
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Schedule a free consultation today and take the first step toward establishing a comprehensive trust for your assets.
              </p>
              <Button size="lg" onClick={() => navigate({ to: '/book-consultation' })}>
                Book Your Free Consultation
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
