import { ReleaseGoal } from '@customTypes/product';
import { ReleaseInfoForm } from '@customTypes/preConfig';
import { productQuery } from '..';
import api from '../api';

jest.mock('../api');

describe('ProductQuery', () => {
  it('deletes a release through the product-scoped endpoint', async () => {
    (api.delete as jest.Mock).mockResolvedValueOnce({ status: 204 });
    await productQuery.deleteRelease('1', '2', 3);
    expect(api.delete).toHaveBeenCalledWith('/v1/organizations/1/products/2/release/3/');
  });

  it('propagates release deletion rejection to the confirmation flow', async () => {
    (api.delete as jest.Mock).mockRejectedValueOnce(new Error('400'));
    await expect(productQuery.deleteRelease('1', '2', 3)).rejects.toThrow('400');
  });

  it('getAllProducts should call api.get with the right URL', async () => {
    const organizationId = '1';
    await productQuery.getAllProducts(organizationId);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/`);
  });

  it('getProductById should call api.get with the right URL', async () => {
    const organizationId = '1';
    const id = '2';
    await productQuery.getProductById(organizationId, id);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${id}/`);
  });

  it('updateProduct should call api.get with the right URL', async () => {
    const organizationId = 1;
    const id = '2';
    await productQuery.updateProduct(id, { name: 'teste', organizationId });
    expect(api.put).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${id}/`, {
      name: 'teste',
      organizationId: 1
    });
  });

  it('getAllRepositories should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    await productQuery.getAllRepositories(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${productId}/repositories/`);
  });

  it('getProductMeasuresHistory should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    await productQuery.getProductMeasuresHistory(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/repository/${productId}/history/measures/`);
  });

  it('postPreConfig should call api.post with the right URL and data', async () => {
    const organizationId = '1';
    const productId = '2';
    const data = {
      name: 'test',
      data: {
        characteristics: [],
        test: 'test'
      }
    };

    await productQuery.postPreConfig(organizationId, productId, data);

    expect(api.post).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/create/release-config/`,
      data
    );
  });

  it('getProductCurrentPreConfig should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    await productQuery.getProductCurrentPreConfig(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/current/release-config/`
    );
  });

  it('getPreConfigEntitiesRelationship should call api.get with the right URL', async () => {
    const organizationId = '1';
    const projectId = '2';
    await productQuery.getPreConfigEntitiesRelationship(organizationId, projectId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${projectId}/entity-relationship-tree/`
    );
  });

  it('createProductReleaseGoal should call api.post with the right URL and data', async () => {
    const organizationId = '1';
    const productId = '2';
    const data = {
      release_name: 'release teste',
      start_at: new Date().toISOString(),
      end_at: new Date().toISOString(),
      changes: []
    } as unknown as ReleaseGoal;
    await productQuery.createProductGoal(organizationId, productId, data);
    expect(api.post).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${productId}/create/goal/`, data);
  });

  it('updateReleaseEndDate should call api.put with the right URL and data', async () => {
    const organizationId = '1';
    const projectId = '2';
    const repositoryId = '3';
    const releaseId = '3';
    await productQuery.updateReleaseEndDate(organizationId, projectId, repositoryId, {});
    expect(api.put).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${projectId}/release/${releaseId}/update-end-at/`,
      {}
    );
  });

  it('createProductRelease should call api.post with the right URL and data', async () => {
    const organizationId = '1';
    const productId = '2';

    await productQuery.createProductRelease(organizationId, productId, {});
    expect(api.post).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${productId}/release/`, {});
  });

  it('getNextReleaseStartDate should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';

    await productQuery.getNextReleaseStartDate(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/release/next-start-date/`
    );
  });

  it('getIsReleaseValid should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    const form: ReleaseInfoForm = {
      goal: 10,
      description: 'teste',
      release_name: 'teste',
      start_at: '12/12/2002',
      end_at: '22/12/2002',
      repositories_ids: []
    };

    await productQuery.getIsReleaseValid(organizationId, productId, form);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/release/is-valid/?nome=${form.release_name}&dt-inicial=${form.start_at}&dt-final=${form.end_at}`
    );
  });

  it('getCharacteristicsLatestValues should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    const repositoryId = '3';
    await productQuery.getCharacteristicsLatestValues(organizationId, productId, repositoryId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/characteristics/`
    );
  });

  it('getSubcharacteristicsLatestValues should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    const repositoryId = '3';
    await productQuery.getSubcharacteristicsLatestValues(organizationId, productId, repositoryId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/subcharacteristics/`
    );
  });

  it('getMeasuresLatestValues should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    const repositoryId = '3';
    await productQuery.getMeasuresLatestValues(organizationId, productId, repositoryId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/measures/`
    );
  });

  // create test to getMetricsLatestValues
  it('getMetricsLatestValues should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    const repositoryId = '3';
    await productQuery.getMetricsLatestValues(organizationId, productId, repositoryId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/repositories/${repositoryId}/latest-values/metrics/`
    );
  });
  it('should return a proper AxiosRequestConfig object', () => {
    const organizationId = '1';
    const productId = '2';
    const expectedResult = {
      url: `/v1/organizations/${organizationId}/products/${productId}/release/`,
      method: 'get'
    };

    expect(productQuery.getReleaseList(organizationId, productId)).toEqual(expectedResult);
  });

  it.each([
    ['', '2'],
    ['1', '']
  ])('getReleaseList should return null when an id is missing (%s, %s)', (organizationId, productId) => {
    expect(productQuery.getReleaseList(organizationId, productId)).toBeNull();
  });

  it('getCurrentReleaseGoal should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    await productQuery.getCurrentReleaseGoal(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${productId}/current/goal/`);
  });

  it('getCompareGoalAccomplished should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    const releaseId = 3;
    await productQuery.getCompareGoalAccomplished(organizationId, productId, releaseId);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${productId}/all/goal/`, {
      params: { release_id: releaseId }
    });
  });

  it('getProductRepositoriesTsqmiHistory should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    await productQuery.getProductRepositoriesTsqmiHistory(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/repositories-tsqmi-historical-values/`
    );
  });

  it('getProductTsqmiReleaseHistoryConfig should return the release history request', () => {
    expect(productQuery.getProductTsqmiReleaseHistoryConfig('1', '2')).toEqual({
      url: '/v1/organizations/1/products/2/repositories-tsqmi-release-history/',
      method: 'get'
    });
  });

  it.each([
    ['', '2'],
    ['1', '']
  ])(
    'getProductTsqmiReleaseHistoryConfig should return null when an id is missing (%s, %s)',
    (organizationId, productId) => {
      expect(productQuery.getProductTsqmiReleaseHistoryConfig(organizationId, productId)).toBeNull();
    }
  );

  it('getProductRepositoriesLatestTsqmi should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    await productQuery.getProductRepositoriesLatestTsqmi(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/repositories-tsqmi-latest-values/`
    );
  });

  it('getProductDefaultPreConfig should call api.get with the right URL', async () => {
    const organizationId = '1';
    const productId = '2';
    await productQuery.getProductDefaultPreConfig(organizationId, productId);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${productId}/default/pre-config/`);
  });

  it('getCurrentGoal should call api.get with the right URL', async () => {
    const organizationId = '1';
    const id = '2';
    const releaseId = 3;
    await productQuery.getCurrentGoal(organizationId, id, releaseId);
    expect(api.get).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${id}/current/goal/`, {
      params: { release_id: releaseId }
    });
  });

  it('createProduct should call api.post with the right URL', async () => {
    const organizationId = 1;
    await productQuery.createProduct({ name: 'teste', organizationId });
    expect(api.post).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/`, {
      name: 'teste',
      organizationId
    });
  });

  it('createProduct should return duplicate name error when API responds with HTTP 400 for product name', async () => {
    const organizationId = 1;
    const errorResponse = {
      response: {
        status: 400,
        data: { name: ['Product with this name already exists.'] }
      }
    };

    (api.post as jest.Mock).mockRejectedValueOnce(errorResponse);

    const result = await productQuery.createProduct({ name: 'teste', organizationId });

    expect(api.post).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/`, {
      name: 'teste',
      organizationId
    });
    expect(result.type).toBe('error');
    expect((result as any).error.message).toBe('Já existe um produto com este nome.');
  });

  it('createProduct should return generic error when API fails for another reason', async () => {
    const organizationId = 1;
    const errorResponse = {
      response: {
        status: 500,
        data: { message: 'Server error' }
      }
    };

    (api.post as jest.Mock).mockRejectedValueOnce(errorResponse);

    const result = await productQuery.createProduct({ name: 'teste', organizationId });

    expect(result.type).toBe('error');
    expect((result as any).error.message).toBe('Erro ao criar o produto.');
  });

  it('deleteProduct should return error result when api.delete rejects', async () => {
    const organizationId = '1';
    const id = '2';
    const error = new Error('delete failed');

    (api.delete as jest.Mock).mockRejectedValueOnce(error);

    const result = await productQuery.deleteProduct(id, organizationId);

    expect(api.delete).toHaveBeenCalledWith(`/v1/organizations/${organizationId}/products/${id}/`);
    expect(result.type).toBe('error');
    expect((result as any).error).toBe(error);
  });

  it('Should call analysis_data endpoint', async () => {
    const organizationId = '1';
    const productId = '2';
    const releaseId = '1';

    await productQuery.getReleaseAnalysisDataByReleaseId(organizationId, productId, releaseId);
    expect(api.get).toHaveBeenCalledWith(
      `/v1/organizations/${organizationId}/products/${productId}/release/${releaseId}/analysis_data/`
    );
  });

  it('Should build the quality-model-tree request of a release', () => {
    expect(productQuery.getQualityModelTreeConfig('1', '2', 42)).toEqual({
      url: '/v1/organizations/1/products/2/quality-model-tree/',
      method: 'get',
      params: { release_id: 42 }
    });
  });

  it('Should not request the quality-model-tree without a release', () => {
    expect(productQuery.getQualityModelTreeConfig('1', '2')).toBeNull();
    expect(productQuery.getQualityModelTreeConfig('', '2', 42)).toBeNull();
  });

  describe('getAnalysisDistribution', () => {
    it('pede as análises de uma entidade num repositório da release', () => {
      expect(
        productQuery.getAnalysisDistribution('1', '2', {
          releaseId: 3,
          repositoryId: 4,
          level: 'characteristic',
          key: 'reliability'
        })
      ).toEqual({
        url: '/v1/organizations/1/products/2/analysis-distribution/',
        method: 'get',
        params: { release_id: 3, repository_id: 4, level: 'characteristic', key: 'reliability' }
      });
    });

    it('no TSQMI, pede sem a chave', () => {
      const request = productQuery.getAnalysisDistribution('1', '2', {
        releaseId: 3,
        repositoryId: 4,
        level: 'tsqmi',
        key: 'tsqmi'
      });

      expect(request?.params).toEqual({ release_id: 3, repository_id: 4, level: 'tsqmi' });
      // a chave do SWR é o request serializado: o parâmetro ausente não pode aparecer nela
      expect(JSON.stringify(request)).not.toContain('"key"');
    });

    it.each<[string, string, number | undefined, number | undefined, string | undefined]>([
      ['', '2', 3, 4, 'reliability'],
      ['1', '', 3, 4, 'reliability'],
      ['1', '2', undefined, 4, 'reliability'],
      ['1', '2', 3, undefined, 'reliability'],
      ['1', '2', 3, 4, undefined]
    ])(
      'não pede nada sem organização, produto, release, repositório ou chave (%s, %s, %s, %s, %s)',
      (organizationId, productId, releaseId, repositoryId, key) => {
        expect(
          productQuery.getAnalysisDistribution(organizationId, productId, {
            releaseId,
            repositoryId,
            level: 'measure',
            key
          })
        ).toBeNull();
      }
    );
  });

  describe('getCorrelation', () => {
    it('pede a correlação do repositório no nível escolhido', () => {
      expect(productQuery.getCorrelation('1', '2', { repositoryId: 4, level: 'subcharacteristic' })).toEqual({
        url: '/v1/organizations/1/products/2/correlation/',
        method: 'get',
        params: { repository_id: 4, level: 'subcharacteristic' }
      });
    });

    it.each<[string, string, number | undefined]>([
      ['', '2', 4],
      ['1', '', 4],
      ['1', '2', undefined]
    ])(
      'não pede nada sem organização, produto ou repositório (%s, %s, %s)',
      (organizationId, productId, repositoryId) => {
        expect(
          productQuery.getCorrelation(organizationId, productId, { repositoryId, level: 'characteristic' })
        ).toBeNull();
      }
    );
  });

  describe('faixas de qualidade (US30.01)', () => {
    const url = '/v1/organizations/1/products/5/quality-bands/';
    const qualityBands = { is_default: false, can_edit: true, bands: [] };

    it('lê as faixas do produto, e nada sem organização ou produto', () => {
      expect(productQuery.getQualityBandsConfig('1', '5')).toEqual({ url, method: 'get' });
      expect(productQuery.getQualityBandsConfig('', '5')).toBeNull();
    });

    it('grava as faixas com PUT e devolve a resposta do Service', async () => {
      const bands = [{ key: 'E' as const, min: 0, max: 0.2 }];
      (api.put as jest.Mock).mockResolvedValueOnce({ data: qualityBands });

      await expect(productQuery.updateQualityBands('1', '5', bands)).resolves.toEqual(qualityBands);
      expect(api.put).toHaveBeenCalledWith(url, { bands });
    });

    it('restaura os padrões com DELETE', async () => {
      (api.delete as jest.Mock).mockResolvedValueOnce({ data: qualityBands });

      await expect(productQuery.restoreQualityBands('1', '5')).resolves.toEqual(qualityBands);
      expect(api.delete).toHaveBeenCalledWith(url);
    });

    it('deixa a falha subir para a tela', async () => {
      (api.put as jest.Mock).mockRejectedValueOnce(new Error('500'));

      await expect(productQuery.updateQualityBands('1', '5', [])).rejects.toThrow('500');
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
});
