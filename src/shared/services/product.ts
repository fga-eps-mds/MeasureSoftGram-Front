import {
  PreConfigEntitiesRelationship,
  MeasuresHistory,
  RepositoriesTsqmiHistory,
  EntitiesMetrics,
  LatestValues,
  Product,
  RepositoriesLatestTsqmi,
  ReleaseGoal,
  EntityLevel,
  EntityMatrixLevel,
  DistributionLevel,
  CorrelationLevel
} from '@customTypes/product';
import { PreConfigData, PreConfigRoot, ReleaseInfoForm } from '@customTypes/preConfig';
import { AHPGroupComparison } from '@customTypes/ahp';
import { ProductQualityBand, ProductQualityBands } from '@customTypes/qualityBands';

import { AxiosError, AxiosRequestConfig } from 'axios';
import type { GetRequest } from '@hooks/useRequest';
import api from './api';
import { DuplicateMessages, saveError } from './saveError';
import i18n from '../i18n/i18n';

const PRODUCT_DUPLICATES: DuplicateMessages = {
  name: {
    server: 'Product with this name already exists.',
    get message() {
      return i18n.t('product:errors.duplicate-name');
    }
  }
};

export interface ProductFormData {
  name: string;
  organizationId?: number;
  description?: string;
  key?: string;
}

/** O detalhe do produto no Service: a organização e os repositórios vêm como URLs da API. */
export type ProductDetail = Product & { organization: string; repositories: string[] };

class ProductQuery {
  async getAllProducts(organizationId: string) {
    return api.get(`/v1/organizations/${organizationId}/products/`);
  }

  async getProductById(organizationId: string, productId: string): Promise<Result<ProductDetail>> {
    try {
      const response = await api.get(`/v1/organizations/${organizationId}/products/${productId}/`);
      return { type: 'success', value: response?.data };
    } catch (err) {
      const error = err as AxiosError;
      return { type: 'error', error };
    }
  }

  async updateProduct(productId: string, data: ProductFormData): Promise<Result<Product>> {
    try {
      const response = await api.put(`/v1/organizations/${data.organizationId}/products/${productId}/`, data);
      return { type: 'success', value: response?.data };
    } catch (err) {
      return { type: 'error', error: saveError(err, PRODUCT_DUPLICATES, i18n.t('product:errors.update')) };
    }
  }

  async getAllRepositories(organizationId: string, productId: string) {
    return api.get(`/v1/organizations/${organizationId}/products/${productId}/repositories/`);
  }

  async getProductMeasuresHistory(organizationId: string, productId: string) {
    const url = `/v1/organizations/${organizationId}/repository/${productId}/history/measures/`;
    return api.get<MeasuresHistory>(url);
  }

  /** `comparisons`: grupos definidos por comparação (US13.01), gravados com a configuração. */
  async postPreConfig(organizationId: string, productId: string, data: { name: string; data: PreConfigData; comparisons?: AHPGroupComparison[] }) {
    return api.post(`/v1/organizations/${organizationId}/products/${productId}/create/release-config/`, data);
  }

  async getProductCurrentPreConfig(organizationId: string, productId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/current/release-config/`;
    return api.get<PreConfigRoot>(url);
  }

  async getProductDefaultPreConfig(organizationId: string, productId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/default/pre-config/`;
    return api.get<PreConfigData>(url);
  }

  async getPreConfigEntitiesRelationship(organizationId: string, projectId: string) {
    const url = `/v1/organizations/${organizationId}/products/${projectId}/entity-relationship-tree/`;
    return api.get<Array<PreConfigEntitiesRelationship>>(url);
  }

  async updateReleaseEndDate(organizationId: string, projectId: string, releaseId: string, data: any) {
    const url = `/v1/organizations/${organizationId}/products/${projectId}/release/${releaseId}/update-end-at/`;
    return api.put<Array<PreConfigEntitiesRelationship>>(url, data);
  }

  async getCharacteristicsLatestValues(organizationId: string, productId: string, repositoryId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/characteristics/`;
    return api.get<Array<LatestValues>>(url);
  }

  async getSubcharacteristicsLatestValues(organizationId: string, productId: string, repositoryId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/subcharacteristics/`;
    return api.get<Array<LatestValues>>(url);
  }

  async getMeasuresLatestValues(organizationId: string, productId: string, repositoryId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/measures/`;
    return api.get<Array<LatestValues>>(url);
  }

  async getMetricsLatestValues(organizationId: string, productId: string, repositoryId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/metrics/`;
    return api.get<Array<EntitiesMetrics>>(url);
  }

  async createProductGoal(organizationId: string, productId: string, data: ReleaseGoal) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/create/goal/`;
    return api.post(url, data);
  }

  async deleteRelease(organizationId: string, productId: string, releaseId: number) {
    return api.delete(`/v1/organizations/${organizationId}/products/${productId}/release/${releaseId}/`);
  }

  async createProductRelease(organizationId: string, productId: string, data: any) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/release/`;
    return api.post(url, data);
  }

  async getCompareGoalAccomplished(organizationId: string, productId: string, releaseId?: number) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/all/goal/`;
    return api.get(url, { params: releaseId && { release_id: releaseId } });
  }

  async getCurrentReleaseGoal(organizationId: string, productId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/current/goal/`;
    return api.get(url);
  }

  async getProductRepositoriesTsqmiHistory(organizationId: string, productId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/repositories-tsqmi-historical-values/`;
    return api.get<RepositoriesTsqmiHistory>(url);
  }

  getProductRepositoriesTsqmiHistoryConfig(organizationId: string, productId: string): AxiosRequestConfig {
    const url = `/v1/organizations/${organizationId}/products/${productId}/repositories-tsqmi-historical-values/`;
    return {
      url,
      method: 'get',
    };
  }


  /** Histórico do TSQMI dos repositórios do produto, com um ponto por release (US06.01). */
  getProductTsqmiReleaseHistoryConfig(organizationId: string, productId: string): GetRequest {
    if (!organizationId || !productId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/repositories-tsqmi-release-history/`,
      method: 'get'
    };
  }

  /** Faixas de qualidade do produto (US30.01). */
  getQualityBandsConfig(organizationId: string, productId: string): GetRequest {
    if (!organizationId || !productId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/quality-bands/`,
      method: 'get'
    };
  }

  /** Grava a régua do produto; só o administrador da organização pode. */
  async updateQualityBands(
    organizationId: string,
    productId: string,
    bands: ProductQualityBand[]
  ): Promise<ProductQualityBands> {
    const response = await api.put<ProductQualityBands>(
      `/v1/organizations/${organizationId}/products/${productId}/quality-bands/`,
      { bands }
    );
    return response.data;
  }

  /** Volta a régua do produto aos valores padrão. */
  async restoreQualityBands(organizationId: string, productId: string): Promise<ProductQualityBands> {
    const response = await api.delete<ProductQualityBands>(
      `/v1/organizations/${organizationId}/products/${productId}/quality-bands/`
    );
    return response.data;
  }

  getProductRepositoriesLatestTsqmiConfig(organizationId: string, productId: string): GetRequest {
    if (!organizationId || !productId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/repositories-tsqmi-latest-values/`,
      method: 'get'
    };
  }

  async getProductRepositoriesLatestTsqmi(organizationId: string, productId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/repositories-tsqmi-latest-values/`;
    return api.get<RepositoriesLatestTsqmi>(url);
  }

  async getCurrentGoal(organizationId: string, productId: string, releaseId?: number) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/current/goal/`;
    return api.get<any>(url, { params: releaseId && { release_id: releaseId } });
  }

  async getReleaseAnalysisDataByReleaseId(organizationId: string, productId: string, releaseId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/release/${releaseId}/analysis_data/`;
    return api.get<any>(url);
  }

  getQualityModelTreeConfig(organizationId: string, productId: string, releaseId?: number): GetRequest {
    if (!organizationId || !productId || !releaseId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/quality-model-tree/`,
      method: 'get',
      params: { release_id: releaseId }
    };
  }

  /** Árvore do modelo da configuração atual do produto, sem depender de uma release. */
  getCurrentQualityModelTreeConfig(organizationId: string, productId: string): GetRequest {
    if (!organizationId || !productId) return null;
    return { url: `/v1/organizations/${organizationId}/products/${productId}/quality-model-tree/`, method: 'get' };
  }

  getRepositoryHistoricalValuesConfig(
    organizationId: string,
    productId: string,
    repositoryId: number | undefined,
    entity: 'characteristics' | 'subcharacteristics' | 'measures' | 'metrics',
    params?: Record<string, string>
  ): GetRequest {
    if (!organizationId || !productId || !repositoryId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/historical-values/${entity}/`,
      method: 'get',
      ...(params ? { params } : {})
    };
  }

  getEntityAnalysisEntities(organizationId: string, productId: string, releaseId?: number): GetRequest {
    if (!organizationId || !productId || !releaseId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/entity-analysis/entities/`,
      method: 'get',
      params: { release_id: releaseId }
    };
  }

  getEntityMatrix(
    organizationId: string,
    productId: string,
    params: { releaseId?: number; level: EntityMatrixLevel }
  ): GetRequest {
    if (!organizationId || !productId || !params.releaseId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/entity-analysis/matrix/`,
      method: 'get',
      params: { release_id: params.releaseId, level: params.level }
    };
  }

  getEntityAnalysis(
    organizationId: string,
    productId: string,
    params: { releaseId?: number; level: EntityLevel; key?: string }
  ): GetRequest {
    if (!organizationId || !productId || !params.releaseId || !params.key) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/entity-analysis/`,
      method: 'get',
      params: { release_id: params.releaseId, level: params.level, key: params.key }
    };
  }

  getRepositoriesConfig(organizationId: string, productId: string): GetRequest {
    if (!organizationId || !productId) return null;
    return { url: `/v1/organizations/${organizationId}/products/${productId}/repositories/`, method: 'get' };
  }

  /** analysis_data da release: planejado (Rp) e, por repositório, realizado (Rd), diff e norm_diff. */
  getReleaseAnalysisDataConfig(organizationId: string, productId: string, releaseId?: number): GetRequest {
    if (!organizationId || !productId || !releaseId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/release/${releaseId}/analysis_data/`,
      method: 'get'
    };
  }

  getReleaseDashboardSummary(organizationId: string, productId: string, releaseId?: number): GetRequest {
    if (!organizationId || !productId || !releaseId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/release-dashboard/summary/`,
      method: 'get',
      params: { release_id: releaseId }
    };
  }

  getReleaseDashboardCharacteristics(organizationId: string, productId: string, releaseId?: number): GetRequest {
    if (!organizationId || !productId || !releaseId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/release-dashboard/characteristics/`,
      method: 'get',
      params: { release_id: releaseId }
    };
  }

  getAnalysisDistribution(
    organizationId: string,
    productId: string,
    {
      releaseId,
      repositoryId,
      level,
      key
    }: { releaseId?: number; repositoryId?: number; level: DistributionLevel; key?: string }
  ): GetRequest {
    // a chave só é obrigatória abaixo do TSQMI; no TSQMI ela fica fora da URL e da chave do SWR
    const needsKey = level !== 'tsqmi';
    if (!organizationId || !productId || !releaseId || !repositoryId || (needsKey && !key)) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/analysis-distribution/`,
      method: 'get',
      params: { release_id: releaseId, repository_id: repositoryId, level, key: needsKey ? key : undefined }
    };
  }

  getCorrelation(
    organizationId: string,
    productId: string,
    { repositoryId, level }: { repositoryId?: number; level: CorrelationLevel }
  ): GetRequest {
    if (!organizationId || !productId || !repositoryId) return null;
    return {
      url: `/v1/organizations/${organizationId}/products/${productId}/correlation/`,
      method: 'get',
      params: { repository_id: repositoryId, level }
    };
  }

  getReleaseList(organizationId: string, productId: string, _releaseId?: number): GetRequest {
    if (!organizationId || !productId) return null;
    const url = `/v1/organizations/${organizationId}/products/${productId}/release/`;
    return {
      url,
      method: 'get'
      // params: releaseId && { release_id: releaseId }
    };
  }

  async createProduct(data: ProductFormData): Promise<Result<Product>> {
    try {
      const response = await api.post(`/v1/organizations/${data.organizationId}/products/`, data);
      return { type: 'success', value: response?.data };
    } catch (err) {
      return { type: 'error', error: saveError(err, PRODUCT_DUPLICATES, i18n.t('product:errors.create')) };
    }
  }

  async deleteProduct(productId: string, organizationId: string | undefined): Promise<Result<void>> {
    try {
      const response = await api.delete(`/v1/organizations/${organizationId}/products/${productId}/`);
      return { type: 'success', value: response?.data };
    } catch (err) {
      const error = err as AxiosError;
      return { type: 'error', error };
    }
  }

  async getIsReleaseValid(organizationId: string, productId: string, form: ReleaseInfoForm) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/release/is-valid/?nome=${form.release_name}&dt-inicial=${form.start_at}&dt-final=${form.end_at}`;
    return api.get<any>(url);
  }

  async getNextReleaseStartDate(organizationId: string, productId: string) {
    const url = `/v1/organizations/${organizationId}/products/${productId}/release/next-start-date/`;
    return api.get<{ next_start_at: string | null; has_previous_release: boolean }>(url);
  }
}

export const productQuery = new ProductQuery();
Object.freeze(productQuery);
