import { test, expect } from './fixtures';

test.describe('Battery Operations workspace', () => {
  test.beforeEach(async ({ gotoPage }) => {
    await gotoPage('/operations');
  });

  test('opens all operational workspaces', async ({ page }) => {
    await expect(page.getByRole('heading', { name: '电池运行与异常处置' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '本班态势' })).toBeVisible();

    await page.getByRole('button', { name: '异常处置', exact: true }).click();
    await expect(page.getByRole('heading', { name: '异常处置' })).toBeVisible();
    await expect(page.getByRole('group', { name: '严重度筛选' })).toBeVisible();

    await page.getByRole('button', { name: '诊断与追溯', exact: true }).click();
    await expect(page.getByRole('heading', { name: '诊断与追溯' })).toBeVisible();
    await expect(page.getByRole('group', { name: '诊断指标' })).toBeVisible();
    await expect(page.getByRole('group', { name: '证据窗口' })).toBeVisible();
  });

  test('keeps workspace selection when the operational role changes', async ({ page }) => {
    await page.getByRole('button', { name: '异常处置', exact: true }).click();
    await page.getByRole('button', { name: '质量工程师', exact: true }).click();
    await expect(page.getByRole('heading', { name: '异常处置' })).toBeVisible();
    await expect(page.getByRole('button', { name: '质量工程师', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});
