import { test as base, expect } from '@playwright/test';

/**
 * Custom test fixtures for AOI Map application
 */

// Extended test with custom fixtures
export const test = base.extend({
  // Auto-wait for map to load
  page: async ({ page }, use) => {
    // Navigate and wait for map
    await page.goto('/');
    await page.waitForSelector('.leaflet-container', { timeout: 15000 });
    
    // Clear localStorage for clean state
    await page.evaluate(() => {
      localStorage.removeItem('aoi-map-features');
      localStorage.removeItem('aoi-map-state');
    });
    
    await use(page);
  },
});

export { expect };

/**
 * Helper functions for tests
 */
export const helpers = {
  /**
   * Click at the center of the map
   */
  async clickMapCenter(page: import('@playwright/test').Page) {
    const map = page.locator('.leaflet-container');
    const box = await map.boundingBox();
    if (!box) throw new Error('Map not found');
    
    await page.mouse.click(
      box.x + box.width / 2,
      box.y + box.height / 2
    );
  },

  /**
   * Create a polygon by clicking multiple points
   */
  async createPolygon(page: import('@playwright/test').Page, points: Array<{ x: number; y: number }>) {
    // Start polygon mode
    const polygonBtn = page.getByRole('button', { name: /polygon/i }).first();
    await polygonBtn.click();
    
    const map = page.locator('.leaflet-container');
    const box = await map.boundingBox();
    if (!box) throw new Error('Map not found');
    
    // Click each point
    for (const point of points) {
      await page.mouse.click(box.x + point.x, box.y + point.y);
      await page.waitForTimeout(100);
    }
    
    // Double-click to complete
    const lastPoint = points[points.length - 1];
    await page.mouse.dblclick(box.x + lastPoint.x, box.y + lastPoint.y);
  },

  /**
   * Create a point feature at map center
   */
  async createPoint(page: import('@playwright/test').Page) {
    const pointBtn = page.getByRole('button', { name: /point/i }).first();
    await pointBtn.click();
    await helpers.clickMapCenter(page);
    await page.waitForTimeout(300);
  },

  /**
   * Get the current feature count
   */
  async getFeatureCount(page: import('@playwright/test').Page): Promise<number> {
    const text = await page.getByText(/Features:/).textContent();
    const match = text?.match(/Features: (\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  },

  /**
   * Search for a location
   */
  async searchLocation(page: import('@playwright/test').Page, query: string) {
    const searchInput = page.getByPlaceholder(/search location/i);
    await searchInput.fill(query);
    await page.waitForTimeout(500); // Wait for debounce
  },

  /**
   * Clear all features
   */
  async clearAllFeatures(page: import('@playwright/test').Page) {
    // Click the clear button if features exist
    const clearBtn = page.locator('aside').getByRole('button').filter({ has: page.locator('svg') });
    const trashBtn = clearBtn.nth(-1); // Usually the last icon button
    
    if (await trashBtn.isVisible()) {
      await trashBtn.click();
      
      // Confirm in dialog
      const confirmBtn = page.getByRole('button', { name: /delete all/i });
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }
    }
  },
};
