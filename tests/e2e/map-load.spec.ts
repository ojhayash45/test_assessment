import { test, expect } from '@playwright/test';

test.describe('Map Loading', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the map container', async ({ page }) => {
    // Wait for Leaflet map container to be present
    const mapContainer = page.locator('.leaflet-container');
    await expect(mapContainer).toBeVisible({ timeout: 10000 });
  });

  test('should load WMS layer tiles', async ({ page }) => {
    // Wait for map to load
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });
    
    // Check that WMS tiles are being requested
    const wmsRequest = page.waitForRequest((request) =>
      request.url().includes('wms.nrw.de') || request.url().includes('wms_nw_dop')
    );

    // Trigger a map interaction to ensure tiles load
    await page.locator('.leaflet-container').click();
    
    // Verify WMS request was made (or check for tile images)
    const tileImages = page.locator('.leaflet-tile-pane img');
    await expect(tileImages.first()).toBeVisible({ timeout: 15000 });
  });

  test('should display header with app title', async ({ page }) => {
    const header = page.locator('header');
    await expect(header).toBeVisible();
    
    const title = page.locator('h1');
    await expect(title).toContainText('AOI Map');
  });

  test('should show sidebar with drawing tools', async ({ page }) => {
    // Sidebar should be visible by default
    const sidebar = page.locator('aside');
    await expect(sidebar).toBeVisible();
    
    // Drawing tools should be present
    const polygonButton = page.getByRole('button', { name: /polygon/i });
    await expect(polygonButton).toBeVisible();
    
    const pointButton = page.getByRole('button', { name: /point/i });
    await expect(pointButton).toBeVisible();
  });

  test('should display status bar with coordinates', async ({ page }) => {
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });
    
    // Move mouse over map to trigger coordinate display
    const mapContainer = page.locator('.leaflet-container');
    await mapContainer.hover();
    
    // Status bar should show zoom level
    const zoomIndicator = page.getByText(/Zoom:/);
    await expect(zoomIndicator).toBeVisible();
  });
});
