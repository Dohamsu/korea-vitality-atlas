import { expect, test } from './fixtures';

test('renders the Stage 1 app shell', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'Korea Vitality Atlas' }),
  ).toBeVisible();
  await expect(page.getByText('Sample data prototype')).toBeVisible();
  await expect(page.getByText(/not official government statistics/)).toBeVisible();
});

test('has no horizontal overflow at 390px mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );

  expect(hasHorizontalOverflow).toBe(false);
});
