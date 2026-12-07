import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { OrganizationProvider } from '@contexts/OrganizationProvider';
import { ProductProvider } from '@contexts/ProductProvider';
import { useRouter } from '@hooks/useRouter';
import type { IReleases } from '@customTypes/product';
import ReleasesTable from '../ReleasesTable';

jest.mock('@hooks/useRouter', () => ({
  useRouter: jest.fn().mockReturnValue({
    push: jest.fn()
  })
}));

const FIRST_RELEASE_NAME = 'First release';

describe('ReleasesTable component', () => {
  beforeEach(() => window.localStorage.setItem('locale_lang', 'pt'));

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render the component and have releases data', () => {
    const releaseList = [
      {
        id: '1',
        release_name: FIRST_RELEASE_NAME,
        start_at: '2022-01-01T10:00:00Z',
        end_at: '2022-01-05T10:00:00Z',
        goal: {}
      }
    ] as unknown as IReleases[];

    const { getByTestId } = render(
      <OrganizationProvider>
        <ProductProvider>
          <ReleasesTable releaseList={releaseList} />
        </ProductProvider>
      </OrganizationProvider>
    );

    const firstRow = getByTestId('repository-row').firstChild as HTMLElement;
    expect(firstRow.textContent).toBe(FIRST_RELEASE_NAME);
    expect(firstRow.nextSibling?.textContent).toBe('01 de janeiro de 2022');
    expect(firstRow.nextSibling?.nextSibling?.textContent).toBe('05 de janeiro de 2022');
  });

  it('should redirect to release page when click on a release row', () => {
    const releaseList = [
      {
        id: '1',
        release_name: FIRST_RELEASE_NAME,
        start_at: '2022-01-01T10:00:00Z',
        end_at: '2022-01-05T10:00:00Z',
        goal: {}
      }
    ] as unknown as IReleases[];

    const { getByTestId } = render(
      <OrganizationProvider>
        <ProductProvider>
          <ReleasesTable releaseList={releaseList} />
        </ProductProvider>
      </OrganizationProvider>
    );

    const firstRow = getByTestId('repository-row').firstChild as HTMLElement;
    fireEvent.click(firstRow);
    expect(useRouter().push).toHaveBeenCalled() as jest.Mocked<any>;
  });
});
