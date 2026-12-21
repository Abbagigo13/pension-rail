import { expect, test } from '@playwright/test';

test.describe('PensionRail landing and docs', () => {
  test('landing renders particles and links to documentation', async ({ page }) => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /A pension that follows your pay/i })).toBeVisible();
    await expect(page.locator('canvas.particle-field')).toBeVisible();
    await expect(page.getByText('The split happens', { exact: false })).toBeVisible();

    await page.locator('.site-nav__links').getByRole('link', { name: 'Documentation' }).click();
    await expect(page).toHaveURL(/\/documentation$/);
    await expect(page.getByRole('heading', { name: /Everything in PensionRail/i })).toBeVisible();
    await expect(page.getByText('v0.4 live testnet + Reflector FX', { exact: false })).toBeVisible();
    await expect(page.getByText('Deployed contract interface (testnet)')).toBeVisible();
  });
});

test.describe('Worker demo passbook', () => {
  test('splits income, handles emergency withdrawal, and resets', async ({ page }) => {
    await page.goto('/worker');
    await expect(page.locator('.passbook__amount')).toHaveText('$117.60');

    await page.getByRole('button', { name: /Simulate income/i }).click();
    const incomeDialog = page.getByRole('dialog');
    await expect(incomeDialog.getByRole('heading', { name: /Simulate an income payment/i })).toBeVisible();
    await incomeDialog.locator('#income-amount').fill('100');
    await incomeDialog.getByRole('button', { name: /Add payment/i }).click();
    await expect(page.locator('.passbook__amount')).toHaveText('$122.60');
    await expect(page.getByText('Income split').first()).toBeVisible();

    await page.getByRole('button', { name: /Emergency withdrawal/i }).click();
    const withdrawDialog = page.getByRole('dialog');
    await withdrawDialog.locator('#withdraw-amount').fill('10');
    await expect(withdrawDialog.getByText('Penalty retained (10%)')).toBeVisible();
    await withdrawDialog.getByRole('button', { name: /Withdraw 90%/i }).click();
    await expect(page.locator('.passbook__amount')).toHaveText('$112.60');

    await page.locator('.dash-intro__actions').getByRole('button', { name: /Settings/i }).click();
    const settingsDialog = page.getByRole('dialog');
    await settingsDialog.locator('#lock-draft').selectOption('1m');
    await settingsDialog.getByRole('button', { name: /Save changes/i }).click();
    await expect(page.getByText('Passbook settings saved.')).toBeVisible();

    await page.locator('.dash-intro__actions').getByRole('button', { name: /Settings/i }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Reset demo data/i }).click();
    await expect(page.locator('.passbook__amount')).toHaveText('$117.60');
  });
});

test.describe('Platform demo console', () => {
  test('pays a worker with a match and adds a match', async ({ page }) => {
    await page.goto('/platform');
    await expect(page.getByRole('heading', { name: /Pay your workers/i })).toBeVisible();
    await expect(page.getByText('$3,430.00').first()).toBeVisible();

    await page.getByRole('button', { name: /Pay income/i }).first().click();
    const payDialog = page.getByRole('dialog');
    await expect(payDialog.getByRole('heading', { name: /Pay a worker through PensionRail/i })).toBeVisible();
    await payDialog.locator('#pay-amount').fill('100');
    await payDialog.getByRole('button', { name: /Send payment/i }).click();
    await expect(page.getByText('$3,530.00').first()).toBeVisible();

    await page.getByRole('button', { name: /Add match/i }).first().click();
    const matchDialog = page.getByRole('dialog');
    await expect(matchDialog.getByRole('heading', { name: /Add a match/i })).toBeVisible();
    await matchDialog.locator('#match-amount').fill('10');
    await matchDialog.getByRole('button', { name: /Add match/i }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('Mobile layout', () => {
  test('landing and worker pages do not overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const landingOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(landingOverflow).toBeLessThanOrEqual(2);

    await page.goto('/worker');
    const workerOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(workerOverflow).toBeLessThanOrEqual(2);
  });
});
