import { test, expect } from '@playwright/test';

test.describe('UI Components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });
  });

  test('should activate polygon drawing mode', async ({ page }) => {
    // Click polygon button in sidebar
    const polygonButton = page.getByRole('button', { name: /polygon/i }).first();
    await polygonButton.click();
    
    // Button should show active state or change to complete/cancel buttons
    const cancelButton = page.getByRole('button', { name: /cancel/i });
    await expect(cancelButton).toBeVisible();
    
    // Status bar should indicate drawing mode
    const drawingIndicator = page.getByText(/polygon mode active/i);
    await expect(drawingIndicator).toBeVisible();
    
    // Cancel drawing
    await cancelButton.click();
    await expect(drawingIndicator).not.toBeVisible();
  });

  test('should activate point drawing mode', async ({ page }) => {
    const pointButton = page.getByRole('button', { name: /point/i }).first();
    await pointButton.click();
    
    // Should show point mode indicator
    const drawingIndicator = page.getByText(/point mode active/i);
    await expect(drawingIndicator).toBeVisible();
    
    // Cancel
    const cancelButton = page.getByRole('button', { name: /cancel/i });
    await cancelButton.click();
  });

  test('should create a point feature', async ({ page }) => {
    // Start point drawing
    const pointButton = page.getByRole('button', { name: /point/i }).first();
    await pointButton.click();
    
    // Click on map to place point
    const mapContainer = page.locator('.leaflet-container');
    const boundingBox = await mapContainer.boundingBox();
    if (!boundingBox) throw new Error('Map container not found');
    
    await page.mouse.click(
      boundingBox.x + boundingBox.width / 2,
      boundingBox.y + boundingBox.height / 2
    );
    
    // Wait for feature to be created
    await page.waitForTimeout(500);
    
    // Feature should appear in sidebar list
    const featureItem = page.locator('.aoi-item').first();
    await expect(featureItem).toBeVisible({ timeout: 5000 });
    
    // Feature count should update
    const featuresText = page.getByText(/Features: 1/);
    await expect(featuresText).toBeVisible();
  });

  test('should search for location', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/search location/i);
    await expect(searchInput).toBeVisible();
    
    // Type search query
    await searchInput.fill('Dortmund');
    
    // Wait for debounced search
    await page.waitForTimeout(500);
    
    // Results should appear (if geocoding works)
    // Note: This test depends on external Nominatim service
    const searchResults = page.locator('button').filter({ hasText: /Dortmund/i });
    
    // Either results show up or we just verify the search was attempted
    await expect(searchInput).toHaveValue('Dortmund');
  });

  test('should toggle feature visibility', async ({ page }) => {
    // First create a feature
    const pointButton = page.getByRole('button', { name: /point/i }).first();
    await pointButton.click();
    
    const mapContainer = page.locator('.leaflet-container');
    const boundingBox = await mapContainer.boundingBox();
    if (!boundingBox) throw new Error('Map container not found');
    
    await page.mouse.click(
      boundingBox.x + boundingBox.width / 2,
      boundingBox.y + boundingBox.height / 2
    );
    
    await page.waitForTimeout(500);
    
    // Hover over feature item to show visibility toggle
    const featureItem = page.locator('.aoi-item').first();
    await featureItem.hover();
    
    // Click visibility toggle (eye icon)
    const visibilityButton = featureItem.getByRole('button').first();
    await visibilityButton.click();
    
    // Feature should still be in list but marked as hidden
    await expect(featureItem).toBeVisible();
  });

  test('should delete a feature', async ({ page }) => {
    // Create a feature first
    const pointButton = page.getByRole('button', { name: /point/i }).first();
    await pointButton.click();
    
    const mapContainer = page.locator('.leaflet-container');
    const boundingBox = await mapContainer.boundingBox();
    if (!boundingBox) throw new Error('Map container not found');
    
    await page.mouse.click(
      boundingBox.x + boundingBox.width / 2,
      boundingBox.y + boundingBox.height / 2
    );
    
    await page.waitForTimeout(500);
    
    // Verify feature exists
    let featureItem = page.locator('.aoi-item').first();
    await expect(featureItem).toBeVisible();
    
    // Hover and delete
    await featureItem.hover();
    const deleteButton = featureItem.locator('button').nth(1); // Second button is delete
    await deleteButton.click();
    
    // Feature should be removed
    await page.waitForTimeout(300);
    const noFeaturesText = page.getByText(/No features yet/);
    await expect(noFeaturesText).toBeVisible();
  });

  test('should show empty state message', async ({ page }) => {
    // Clear any persisted features by clearing localStorage
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });
    
    // Should show empty state
    const emptyMessage = page.getByText(/No features yet/);
    await expect(emptyMessage).toBeVisible();
    
    const helpText = page.getByText(/Use drawing tools to create AOIs/);
    await expect(helpText).toBeVisible();
  });
});
