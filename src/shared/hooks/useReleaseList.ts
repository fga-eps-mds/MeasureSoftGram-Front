import { mutate } from 'swr';
import { useRequest } from '@hooks/useRequest';
import { productQuery } from '@services/product';
import { ReleasesPaginated } from '@customTypes/product';

const REVALIDATE_ON_VISIT = { dedupingInterval: 2000, revalidateOnMount: true };

/**
 * Lista de releases do produto compartilhada no cache do SWR.
 */
export function useReleaseList(organizationId?: string, productId?: string) {
  const {
    data,
    error,
    isLoading,
    mutate: mutateList,
  } = useRequest<ReleasesPaginated>(
    productQuery.getReleaseList(organizationId as string, productId as string),
    REVALIDATE_ON_VISIT
  );

  return { releaseList: data, error, isLoading, mutate: mutateList };
}

/** Revalida a lista de releases no cache do SWR após criar ou atualizar uma release. */
export function refreshReleaseList(organizationId: string, productId: string) {
  const request = productQuery.getReleaseList(organizationId, productId);
  return request ? mutate(JSON.stringify(request)) : Promise.resolve();
}
