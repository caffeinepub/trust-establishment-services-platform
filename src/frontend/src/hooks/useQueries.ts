import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type {
  UserProfile,
  Consultation,
  EducationalContent,
  ClientProgress,
  Testimonial,
  ShoppingItem,
  StripeConfiguration,
  Variant_scheduled_cancelled_completed,
} from '../backend';
import { Principal } from '@icp-sdk/core/principal';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Admin Check
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// Consultation Queries
export function useGetUserConsultations() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Consultation[]>({
    queryKey: ['userConsultations', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getUserConsultations(identity.getPrincipal());
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useGetAllConsultations() {
  const { actor, isFetching } = useActor();

  return useQuery<Consultation[]>({
    queryKey: ['allConsultations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConsultations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBookConsultation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (consultation: Consultation) => {
      if (!actor) throw new Error('Actor not available');
      await actor.bookConsultation(consultation);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userConsultations'] });
      queryClient.invalidateQueries({ queryKey: ['allConsultations'] });
    },
  });
}

export function useUpdateConsultationStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Variant_scheduled_cancelled_completed }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateConsultationStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allConsultations'] });
      queryClient.invalidateQueries({ queryKey: ['userConsultations'] });
    },
  });
}

// Educational Content Queries
export function useGetEducationalContent() {
  const { actor, isFetching } = useActor();

  return useQuery<EducationalContent[]>({
    queryKey: ['educationalContent'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEducationalContent();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddEducationalContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (content: EducationalContent) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addEducationalContent(content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['educationalContent'] });
    },
  });
}

export function useDeleteEducationalContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteEducationalContent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['educationalContent'] });
    },
  });
}

// Client Progress Queries
export function useGetClientProgress() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ClientProgress[]>({
    queryKey: ['clientProgress', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getClientProgress(identity.getPrincipal());
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useUpdateClientProgress() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (progress: ClientProgress) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateClientProgress(progress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientProgress'] });
    },
  });
}

// Testimonials Queries
export function useGetTestimonials() {
  const { actor, isFetching } = useActor();

  return useQuery<Testimonial[]>({
    queryKey: ['testimonials'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTestimonials();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTestimonial() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (testimonial: Testimonial) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addTestimonial(testimonial);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
  });
}

// Stripe Queries
export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: StripeConfiguration) => {
      if (!actor) throw new Error('Actor not available');
      await actor.setStripeConfiguration(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
    },
  });
}

export function useCreateCheckoutSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ items, successUrl, cancelUrl }: { items: ShoppingItem[]; successUrl: string; cancelUrl: string }) => {
      if (!actor) throw new Error('Actor not available');
      const result = await actor.createCheckoutSession(items, successUrl, cancelUrl);
      return JSON.parse(result) as { id: string; url: string };
    },
  });
}

// Utility
export function useGetCurrentTime() {
  const { actor } = useActor();

  return useQuery<bigint>({
    queryKey: ['currentTime'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCurrentTime();
    },
    enabled: !!actor,
    staleTime: 0,
  });
}
