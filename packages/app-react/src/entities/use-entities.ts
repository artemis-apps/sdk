import {
  type Entity,
  type EntityHandler,
  type EntityKind,
  type EntityTypeDefinition,
  operationPermission,
  type ProviderSummary,
  typePermission,
} from '@ismou-workspace/contracts';
import { type QueryClient, useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import type { z } from 'zod';
import { useAppSession } from '../use-app-session.ts';
import {
  type EntityListOptions,
  type EntityTarget,
  fetchEntityHandlers,
  fetchEntityKinds,
  fetchEntityTypes,
  listEntities,
} from './entities.api.ts';

/** How long types, handlers and kinds stay fresh: they change with enrollments only. */
const TYPES_STALE_TIME_MS = 10 * 60 * 1000;

/** Query keys of the entity queries, to invalidate after a change. */
export const entityQueryKeys = {
  types: ['entity-types'] as const,
  handlers: (type: string) => ['entity-types', type, 'handlers'] as const,
  kinds: (type: string) => ['entity-types', type, 'kinds'] as const,
  /** Every list of a type, whatever its options. */
  lists: (type: string) => ['entities', type] as const,
  list: (type: string, options: EntityListOptions) => ['entities', type, options] as const,
};

/** Refetches every list of these types (after a creation, a change, a move). */
export function invalidateEntities(queryClient: QueryClient, ...types: string[]) {
  return Promise.all(
    types.map((type) => queryClient.invalidateQueries({ queryKey: entityQueryKeys.lists(type) })),
  );
}

/** Every entity type of the platform, by id: names, permissions, operations. */
export function useEntityTypes(): ReadonlyMap<string, EntityTypeDefinition> | undefined {
  const query = useQuery({
    queryKey: entityQueryKeys.types,
    queryFn: ({ signal }) => fetchEntityTypes(signal),
    staleTime: TYPES_STALE_TIME_MS,
  });
  return query.data && new Map(query.data.types.map((type) => [type.id, type]));
}

const NO_HANDLERS: readonly EntityHandler[] = [];

/**
 * The apps handling actions on entities of the type, by action and kind: none while they load,
 * or when the core can't tell.
 */
export function useEntityHandlers(type: string): readonly EntityHandler[] {
  const query = useQuery({
    queryKey: entityQueryKeys.handlers(type),
    queryFn: ({ signal }) => fetchEntityHandlers(type, signal),
    staleTime: TYPES_STALE_TIME_MS,
  });
  return query.data?.handlers ?? NO_HANDLERS;
}

const NO_KINDS: readonly EntityKind[] = [];

/**
 * The kinds of entities of the type the apps support, app by app in the platform's order: their
 * icons, and whether new ones can start from a template. None while they load, or when the core
 * can't tell.
 */
export function useEntityKinds(type: string): readonly EntityKind[] {
  const query = useQuery({
    queryKey: entityQueryKeys.kinds(type),
    queryFn: ({ signal }) => fetchEntityKinds(type, signal),
    staleTime: TYPES_STALE_TIME_MS,
  });
  return query.data?.kinds ?? NO_KINDS;
}

/** Every entity of a type the account reaches, from every provider. */
export function useEntities<Data extends z.ZodType>(
  type: string,
  data: Data,
  options: EntityListOptions = {},
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: entityQueryKeys.list(type, options),
    queryFn: ({ signal }) => listEntities(type, data, options, signal),
    enabled,
  });
}

/** An entity as operations name it. */
export function entityTarget(
  entity: Pick<Entity, 'type' | 'providerId' | 'ownerId' | 'id' | 'access'>,
): EntityTarget {
  return {
    type: entity.type,
    providerId: entity.providerId,
    ownerId: entity.ownerId,
    id: entity.id,
    via: entity.access.via,
  };
}

/** A key unique among the entities of a type, whatever their provider and owner. */
export function entityKey(entity: Pick<Entity, 'providerId' | 'ownerId' | 'id'>): string {
  return JSON.stringify([entity.providerId, entity.ownerId, entity.id]);
}

/**
 * Whether an operation can be offered on an entity: its provider implements it, the account
 * holds the permission it needs on the entity, and the app received that permission.
 */
export function useEntityAbility() {
  const session = useAppSession();
  return useCallback(
    (
      entity: Pick<Entity, 'type' | 'access'>,
      definition: Pick<EntityTypeDefinition, 'operations'> | undefined,
      provider: Pick<ProviderSummary, 'operations'> | undefined,
      operation: string,
    ) => {
      const permission = definition && operationPermission(definition, operation);
      return (
        permission !== undefined &&
        provider?.operations.includes(operation) === true &&
        entity.access.permissions.includes(permission) &&
        session.permissions.includes(typePermission(entity.type, permission))
      );
    },
    [session.permissions],
  );
}
