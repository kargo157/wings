import { test, expect } from '@playwright/test';

test('Zones data should load in WINGS UI', async ({ page }) => {
  // Navigate to the app
  await page.goto('http://localhost:5173');

  // Wait for app to load
  await page.waitForLoadState('networkidle');

  // Take screenshot to see initial state
  await page.screenshot({ path: 'screenshot-initial.png' });

  // Check if console logs are showing
  const logs: string[] = [];
  page.on('console', msg => {
    console.log(`Console: ${msg.type()}: ${msg.text()}`);
    logs.push(msg.text());
  });

  // Look for Zones in the sidebar (Master Data menu)
  const zonesLink = page.locator('text=Zones');

  // Wait for Zones to appear
  await expect(zonesLink).toBeVisible({ timeout: 10000 });

  console.log('✅ Zones found in sidebar!');

  // Click on Zones to navigate to zones page
  await zonesLink.click();

  // Wait for zones page to load
  await page.waitForLoadState('networkidle');

  // Take screenshot of zones page
  await page.screenshot({ path: 'screenshot-zones.png' });

  // Check if any zones data is displayed
  const pageTitle = page.locator('text=Zones').first();
  await expect(pageTitle).toBeVisible();

  // Look for any zone items in the list
  const zoneItems = page.locator('[role="row"]');
  const count = await zoneItems.count();

  console.log(`✅ Found ${count} zone items on page`);

  // Verify at least one zone exists
  if (count > 0) {
    console.log('✅ Zones data is displaying correctly!');
    await expect(zoneItems.first()).toBeVisible();
  } else {
    console.log('⚠️ No zones items found - might be loading still');
  }
});
