import { expect, test } from './fixtures';

test('renders map MVP and updates the detail panel on region click', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.locator('.leaflet-container')).toBeVisible();
  await expect(page.getByTestId('region-path')).toHaveCount(8);
  await expect(page.getByTestId('risk-legend')).toBeVisible();
  await expect(page.getByTestId('data-source-badge')).toBeVisible();
  await expect(page.getByText(/OpenStreetMap contributors/)).toBeVisible();

  await page.locator('[data-region-code="44760"]').click();
  await expect(
    page.getByRole('heading', { name: '충청남도 부여군' }),
  ).toBeVisible();
  await expect(page.getByText(/프로젝트 자체 합성 지표/)).toBeVisible();
});

test('uses a bottom sheet detail panel on mobile without horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const panel = page.getByTestId('region-detail-panel');
  await expect(panel).toBeVisible();

  const panelPosition = await panel.evaluate(
    (element) => window.getComputedStyle(element.parentElement!).position,
  );
  expect(panelPosition).toBe('fixed');

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});
