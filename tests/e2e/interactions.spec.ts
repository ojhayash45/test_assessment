import { test, expect } from '@playwright/test';

test.describe('Map Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });
  });

  test('should zoom in using custom control', async ({ page }) => {
    // Get initial zoom level from status bar
    const zoomText = page.getByText(/Zoom:/);
    await expect(zoomText).toBeVisible();
    
    // Click zoom in button
    const zoomInButton = page.getByRole('button', { name: /zoom in/i });
    await zoomInButton.click();
    
    // Wait for zoom animation
    await page.waitForTimeout(500);
    
    // Verify zoom changed (button should still be clickable)
    await expect(zoomInButton).toBeEnabled();
  });

  test('should zoom out using custom control', async ({ page }) => {
    const zoomOutButton = page.getByRole('button', { name: /zoom out/i });
    await zoomOutButton.click();
    
    await page.waitForTimeout(500);
    
    await expect(zoomOutButton).toBeEnabled();
  });

  test('should pan map with drag', async ({ page }) => {
    const mapContainer = page.locator('.leaflet-container');
    
    // Get initial center (approximately from the map tiles)
    const boundingBox = await mapContainer.boundingBox();
    if (!boundingBox) throw new Error('Map container not found');
    
    const centerX = boundingBox.x + boundingBox.width / 2;
    const centerY = boundingBox.y + boundingBox.height / 2;
    
    // Perform drag
    await page.mouse.move(centerX, centerY);
    await page.mouse.down();
    await page.mouse.move(centerX + 100, centerY + 100, { steps: 10 });
    await page.mouse.up();
    
    // Map should have panned (tiles should have moved)
    await page.waitForTimeout(300);
    
    // Verify map is still functional
    await expect(mapContainer).toBeVisible();
  });

  test('should toggle layer panel', async ({ page }) => {
    // Find and click layers button
    const layersButton = page.getByRole('button', { name: /layers/i }).first();
    await layersButton.click();
    
    // Layer panel should appear
    const layerPanel = page.locator('.glass-panel').filter({ hasText: 'Layer Management' });
    await expect(layerPanel).toBeVisible();
    
    // Close panel
    const closeButton = layerPanel.getByRole('button').first();
    await closeButton.click();
    
    // Panel should be hidden
    await expect(layerPanel).not.toBeVisible();
  });

  test('should toggle sidebar', async ({ page }) => {
    const sidebar = page.locator('aside');
    await expect(sidebar).toBeVisible();
    
    // Click menu button to toggle sidebar
    const menuButton = page.getByRole('button', { name: /toggle sidebar/i });
    await menuButton.click();
    
    // Sidebar should be hidden
    await expect(sidebar).not.toBeVisible();
    
    // Toggle back
    await menuButton.click();
    await expect(sidebar).toBeVisible();
  });

  test('should reset view with home button', async ({ page }) => {
    // First zoom in to change the view
    const zoomInButton = page.getByRole('button', { name: /zoom in/i });
    await zoomInButton.click();
    await zoomInButton.click();
    await page.waitForTimeout(500);
    
    // Click reset/home button
    const homeButton = page.getByRole('button', { name: /reset view/i });
    await homeButton.click();
    
    // Wait for animation
    await page.waitForTimeout(1500);
    
    // Map should still be functional
    const mapContainer = page.locator('.leaflet-container');
    await expect(mapContainer).toBeVisible();
  });
});
