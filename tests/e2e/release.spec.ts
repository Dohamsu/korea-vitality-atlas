import { expect, test } from './fixtures';

const viewports = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

for (const viewport of viewports) {
  test(`release flow works on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Korea Vitality Atlas' }),
    ).toBeVisible();
    await expect(page.getByText('Sample data prototype')).toBeVisible();
    await expect(page.getByText(/not official government statistics/)).toBeVisible();
    await expect(page.getByTestId('data-source-badge')).toContainText(
      'Sample prototype',
    );

    await page.getByTestId('layer-toggle-population-change').click();
    await expect(page.getByTestId('risk-legend')).toContainText('인구증감');

    await page.getByLabel('Search').fill('부여');
    await page.getByTestId('search-result').first().click();
    await expect(
      page.getByRole('heading', { name: '충청남도 부여군' }),
    ).toBeVisible();

    await page.getByTestId('ranking-item').first().click();
    await expect(
      page.getByRole('heading', { name: '경상북도 봉화군' }),
    ).toBeVisible();

    const focusedRegion = page.locator('[data-region-code="41131"]');
    await focusedRegion.focus();
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('heading', { name: '경기도 성남시 수정구' }),
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
}
