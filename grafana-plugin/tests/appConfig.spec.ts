import { test, expect } from './fixtures';

test('shows the evidence boundary beside live operational data', async ({ gotoPage, page }) => {
  await gotoPage('/operations');

  await expect(page.getByText(/聚合证据|通道证据可用/).first()).toBeVisible();
  await expect(page.getByText(/阈值命中需要人工确认/)).toBeVisible();
  await expect(page.getByText(/模拟聚合数据|实测聚合数据|缓存聚合数据|真实通道数据/).first()).toBeVisible();
});
