import { expect, test } from './fixtures';

test('layer toggle changes legend and region visual state', async ({ page }) => {
  await page.goto('/');

  const region = page.locator('[data-region-code="41131"]');
  const initialFill = await region.getAttribute('fill');

  await page.getByTestId('layer-toggle-aging').click();

  await expect(page.getByTestId('layer-toggle-aging')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByTestId('risk-legend')).toContainText('고령화');
  await expect(page.getByTestId('risk-legend')).toContainText('40% 이상');
  await expect(region).toHaveAttribute('data-layer', 'aging');

  const agingFill = await region.getAttribute('fill');
  expect(agingFill).not.toBe(initialFill);
});

test('search selects a region and updates the detail panel', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Search').fill('부여');
  await page.getByTestId('search-result').first().click();

  await expect(
    page.getByRole('heading', { name: '충청남도 부여군' }),
  ).toBeVisible();
  await expect(page.locator('[data-region-code="44760"]')).toHaveAttribute(
    'stroke-width',
    '7',
  );
});

test('ranking click updates selected region detail', async ({ page }) => {
  await page.goto('/');

  await page.getByTestId('ranking-item').first().click();

  await expect(
    page.getByRole('heading', { name: '경상북도 봉화군' }),
  ).toBeVisible();
});

test('mobile exploration controls work without horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect(page.getByTestId('layer-toggle-youth')).toBeVisible();
  await page.getByTestId('layer-toggle-youth').click();
  await expect(page.getByTestId('risk-legend')).toContainText('청년비율');

  await page.getByLabel('Search').fill('성남');
  await page.getByTestId('search-result').first().click();
  await expect(
    page.getByRole('heading', { name: '경기도 성남시 수정구' }),
  ).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});
