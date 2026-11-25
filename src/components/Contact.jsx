import React, { useState } from 'react';
import { Section } from '@astryxdesign/core/Section';
import { Heading } from '@astryxdesign/core/Heading';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { Banner } from '@astryxdesign/core/Banner';
import { VStack } from '@astryxdesign/core/VStack';
import { profileData } from '../data/profileData';
import { Mail, MapPin } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);

      const mailtoSubject = encodeURIComponent(`Portfolio Inquiry from ${formData.name}`);
      const mailtoBody = encodeURIComponent(`From: ${formData.name} (${formData.email})\n\n${formData.message}`);
      window.location.href = `mailto:${profileData.email}?subject=${mailtoSubject}&body=${mailtoBody}`;
    }, 500);
  };

  return (
    <Section id="contact" variant="section" padding={6} className="py-14 border-t border-[var(--app-border)] bg-[var(--app-surface-subtle)]/50 transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <Grid columns={{ minWidth: 300, max: 2 }} gap={8} align="center">

          {/* Left: Concise Info */}
          <VStack gap={4}>
            <Badge label="Collaborate" variant="neutral" size="sm" />
            <Heading level={2} weight="bold">
              Get in Touch
            </Heading>
            <p className="text-sm sm:text-base text-[var(--app-text-muted)]">
              Open to biotech collaborations, molecular dynamics consulting, and AI drug discovery research.
            </p>

            <VStack gap={3} className="pt-2">
              <a
                href={`mailto:${profileData.email}`}
                className="inline-flex items-center gap-2.5 text-sm font-medium text-[var(--app-text)] hover:text-emerald-600 transition-colors"
              >
                <Mail className="w-4 h-4 text-emerald-500" />
                {profileData.email}
              </a>
              <div className="inline-flex items-center gap-2.5 text-sm text-[var(--app-text-muted)]">
                <MapPin className="w-4 h-4 text-emerald-500" />
                {profileData.location}
              </div>
            </VStack>
          </VStack>

          {/* Right: Streamlined Form */}
          <Card padding={5} elevation="none" className="border border-[var(--app-border)] bg-[var(--app-card-bg)] shadow-sm">
            <form onSubmit={handleSubmit}>
              <VStack gap={4}>
                {submitted && (
                  <Banner
                    status="success"
                    title="Message ready!"
                    description="Opening your email client."
                    isDismissable
                    onDismiss={() => setSubmitted(false)}
                  />
                )}

                <TextInput
                  label="Name"
                  placeholder="Dr. Jane Doe"
                  value={formData.name}
                  onChange={(val) => setFormData(prev => ({ ...prev, name: val }))}
                  isRequired
                  width="100%"
                />

                <TextInput
                  label="Email"
                  type="email"
                  placeholder="jane@biotech.com"
                  value={formData.email}
                  onChange={(val) => setFormData(prev => ({ ...prev, email: val }))}
                  isRequired
                  width="100%"
                />

                <TextArea
                  label="Message"
                  placeholder="Tell me about your project..."
                  value={formData.message}
                  onChange={(val) => setFormData(prev => ({ ...prev, message: val }))}
                  isRequired
                  rows={3}
                  width="100%"
                />

                <Button
                  label={isSubmitting ? "Preparing..." : "Send Message"}
                  variant="primary"
                  size="md"
                  type="submit"
                  isLoading={isSubmitting}
                  width="100%"
                />
              </VStack>
            </form>
          </Card>

        </Grid>
      </div>
    </Section>
  );
}
