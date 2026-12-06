import { expect, test } from './support/fixtures';
import { PRODUCT_PATH, RELEASES_API, page as paginated } from './fixtures/common';
import { releases } from './fixtures/common';

const latest = { ...releases[1], is_active: true, can_delete: true };
const previous = { ...releases[0], is_active: false, can_delete: false };
const scenario = { [RELEASES_API]: paginated([latest, previous]) };

test.describe('@US36.01 Exclusão da última release', () => {
  test.use({ scenario });

  test('bloqueia a anterior e exclui a ativa atualizando a lista sem navegar', async ({ page, api }) => {
    await page.goto(`${PRODUCT_PATH}/releases/`);
    const remove = page.getByRole('button', { name: `Excluir release ${latest.release_name}`, exact: true });
    const blocked = page.getByRole('button', { name: `Excluir release ${previous.release_name}`, exact: true });
    await expect(blocked).toBeDisabled();
    await blocked.locator('..').hover();
    await expect(page.getByRole('tooltip')).toHaveText('Apenas a última release do produto pode ser excluída');
    await expect(page.getByText('Ativa', { exact: true })).toHaveCount(1);
    await remove.click();
    await expect(page.getByText(/medições coletadas não serão apagadas/)).toBeVisible();
    await page.getByTestId('dismissBtnClick').click();
    await expect(remove).toBeVisible();
    api.set(`${RELEASES_API}${latest.id}/`, (_url: URL, method: string) => {
      if (method !== 'DELETE') throw new Error(`Método inesperado: ${method}`);
      api.set(RELEASES_API, paginated([{ ...previous, can_delete: true }]));
      return { status: 204 };
    });
    await remove.click();
    await page.getByTestId('confirmBtnClick').click();
    await expect(remove).toHaveCount(0);
    await expect(blocked).toBeEnabled();
    await expect(page.getByText('Release excluída com sucesso.')).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${PRODUCT_PATH}/releases/?$`));
  });

  test('permite excluir a última encerrada e preserva a linha quando o Service recusa', async ({ page, api }) => {
    api.set(RELEASES_API, paginated([{ ...latest, is_active: false }]));
    api.set(`${RELEASES_API}${latest.id}/`, { status: 400, json: { detail: 'Release não é mais a última.' } });
    await page.goto(`${PRODUCT_PATH}/releases/`);
    await expect(page.getByText('Ativa', { exact: true })).toHaveCount(0);
    const remove = page.getByRole('button', { name: `Excluir release ${latest.release_name}`, exact: true });
    await remove.click();
    await page.getByTestId('confirmBtnClick').click();
    await expect(page.getByText(/Não foi possível excluir a release/)).toBeVisible();
    await expect(page.getByTestId('confirmBtnClick')).toBeVisible();
    await page.getByTestId('dismissBtnClick').click();
    await expect(remove).toBeEnabled();
  });

  test('esvazia a tabela ao excluir a única release', async ({ page, api }) => {
    api.set(RELEASES_API, paginated([latest]));
    api.set(`${RELEASES_API}${latest.id}/`, () => {
      api.set(RELEASES_API, paginated([]));
      return { status: 204 };
    });
    await page.goto(`${PRODUCT_PATH}/releases/`);
    await page.getByRole('button', { name: `Excluir release ${latest.release_name}`, exact: true }).click();
    await page.getByTestId('confirmBtnClick').click();
    await expect(page.getByTestId('repository-row')).toHaveCount(0);
    await expect(page.getByText('Release excluída com sucesso.')).toBeVisible();
  });
});
