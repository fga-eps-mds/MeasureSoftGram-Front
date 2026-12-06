import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'react-toastify';
import { productQuery } from '@services/product';
import { refreshReleaseList } from '@hooks/useReleaseList';
import { IReleases } from '@customTypes/product';
import { useRouter } from '@hooks/useRouter';
import ReleasesTable from '../ReleasesTable';

jest.mock('@hooks/useRouter', () => ({ useRouter: () => ({ push: mockPush }) }));
const mockPush = jest.fn();
jest.mock('@contexts/ProductProvider', () => ({ useProductContext: () => ({ currentProduct: { id: '2' } }) }));
jest.mock('@contexts/OrganizationProvider', () => ({ useOrganizationContext: () => ({ currentOrganization: { id: '1' } }) }));
jest.mock('@services/product', () => ({ productQuery: { deleteRelease: jest.fn() } }));
jest.mock('@hooks/useReleaseList', () => ({ refreshReleaseList: jest.fn() }));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const release = (id: number, flags: Partial<IReleases> = {}): IReleases => ({
  id, release_name: `R${id}`, start_at: '2020-01-01', end_at: '2020-02-01', created_by: 1, product: 2, ...flags
});
const remove = () => screen.getByRole('button', { name: 'Excluir release R2' });
const confirm = () => screen.getByTestId('confirmBtnClick');

describe('Release deletion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (productQuery.deleteRelease as jest.Mock).mockResolvedValue({ status: 204 });
    (refreshReleaseList as jest.Mock).mockResolvedValue(undefined);
  });

  it('uses API flags for the badge and permits deleting an expired latest release', () => {
    render(<ReleasesTable releaseList={[release(1, { is_active: true }), release(2, { can_delete: true })]} />);
    expect(within(screen.getAllByTestId('repository-row')[0]).getByText('Ativa')).toBeVisible();
    expect(within(screen.getAllByTestId('repository-row')[1]).queryByText('Ativa')).toBeNull();
    expect(remove()).toBeEnabled();
    fireEvent.click(remove());
    expect(screen.getByText(/medições coletadas não serão apagadas/)).toBeVisible();
    expect(useRouter().push).not.toHaveBeenCalled();
  });

  it('disables older releases, explains why on hover, and does not navigate', async () => {
    render(<ReleasesTable releaseList={[release(2, { can_delete: false })]} />);
    expect(remove()).toBeDisabled();
    await userEvent.hover(remove().parentElement!);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Apenas a última release do produto pode ser excluída');
    fireEvent.click(remove().parentElement!);
    expect(screen.queryByTestId('confirmBtnClick')).toBeNull();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('fails closed when the API does not provide can_delete', () => {
    render(<ReleasesTable releaseList={[release(2)]} />);
    expect(remove()).toBeDisabled();
  });

  it('cancels without sending DELETE', () => {
    render(<ReleasesTable releaseList={[release(2, { can_delete: true })]} />);
    fireEvent.click(remove());
    fireEvent.click(screen.getByTestId('dismissBtnClick'));
    expect(productQuery.deleteRelease).not.toHaveBeenCalled();
    expect(screen.queryByTestId('confirmBtnClick')).toBeNull();
  });

  it('deletes the selected release, refreshes the shared list and reports success', async () => {
    render(<ReleasesTable releaseList={[release(2, { can_delete: true })]} />);
    fireEvent.click(remove());
    fireEvent.click(confirm());
    await waitFor(() => expect(refreshReleaseList).toHaveBeenCalledWith('1', '2'));
    expect(productQuery.deleteRelease).toHaveBeenCalledWith('1', '2', 2);
    expect(toast.success).toHaveBeenCalledWith('Release excluída com sucesso.');
    expect(screen.queryByTestId('confirmBtnClick')).toBeNull();
  });

  it('keeps the modal and list on API rejection and permits retry', async () => {
    (productQuery.deleteRelease as jest.Mock).mockRejectedValueOnce(new Error('400'));
    render(<ReleasesTable releaseList={[release(2, { can_delete: true })]} />);
    fireEvent.click(remove());
    fireEvent.click(confirm());
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(refreshReleaseList).not.toHaveBeenCalled();
    expect(confirm()).toBeVisible();
    fireEvent.click(confirm());
    await waitFor(() => expect(refreshReleaseList).toHaveBeenCalled());
  });

  it('sends only one DELETE during a pending request', async () => {
    let resolve!: (value: unknown) => void;
    (productQuery.deleteRelease as jest.Mock).mockReturnValue(new Promise(r => { resolve = r; }));
    render(<ReleasesTable releaseList={[release(2, { can_delete: true })]} />);
    fireEvent.click(remove());
    fireEvent.click(confirm());
    fireEvent.click(confirm());
    fireEvent.click(screen.getByTestId('dismissBtnClick'));
    expect(confirm()).toBeVisible();
    expect(productQuery.deleteRelease).toHaveBeenCalledTimes(1);
    resolve({ status: 204 });
    await waitFor(() => expect(refreshReleaseList).toHaveBeenCalled());
  });

  it('distinguishes a refresh failure from a failed deletion', async () => {
    (refreshReleaseList as jest.Mock).mockRejectedValueOnce(new Error('offline'));
    render(<ReleasesTable releaseList={[release(2, { can_delete: true })]} />);
    fireEvent.click(remove());
    fireEvent.click(confirm());
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('Release excluída, mas')));
    expect(screen.queryByTestId('confirmBtnClick')).toBeNull();
  });
});
