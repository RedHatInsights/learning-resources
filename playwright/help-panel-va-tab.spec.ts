import { test, expect, type Page } from '@playwright/test';
import {
  disableCookiePrompt,
  CHROME_HEADER_LOAD_TIMEOUT,
  HELP_PANEL_TABS_LOAD_TIMEOUT,
  PAGE_LOAD_TIMEOUT,
  openHelpPanel,
  switchToHelpPanelTab,
  waitForHelpPanelTabsLoaded,
} from './test-utils';

// The federated VA module loads after the tab is clicked.
const VA_MODULE_LOAD_TIMEOUT = 30000;

const vaTab = (page: Page) =>
  page.getByRole('tab', { name: 'Virtual Assistant' });
const fullscreenToggle = (page: Page) =>
  page.locator('button[aria-label="Switch chatbot to fullscreen mode"]');
const restoreToggle = (page: Page) =>
  page.locator('button[aria-label="Switch to default mode"]');
const closeChatButton = (page: Page) =>
  page.locator('button[aria-label="Close AI assistant"]');
const chatbotHeader = (page: Page) => page.locator('.pf-chatbot__header');
const composer = (page: Page) => page.locator('.pf-chatbot__footer textarea');
const helpPanelTitle = (page: Page) =>
  page.locator('[data-ouia-component-id="help-panel-title"]');
const helpTrigger = (page: Page) => page.getByLabel('Toggle help panel');

test.describe('help panel - virtual assistant tab', () => {
  test.beforeEach(async ({ page }): Promise<void> => {
    // Block trustarc cookie prompts
    await disableCookiePrompt(page);

    // Navigate to dashboard - authentication state is already loaded from global setup
    await page.goto('/', { waitUntil: 'load', timeout: PAGE_LOAD_TIMEOUT });

    // Wait for chrome header to be fully loaded before interacting with help panel
    await expect(page.getByText('Hi,')).toBeVisible({
      timeout: CHROME_HEADER_LOAD_TIMEOUT,
    });

    await openHelpPanel(page);
    await waitForHelpPanelTabsLoaded(page);

    // The VA tab is behind feature flags; skip when it is not enabled.
    const tabAppeared = await vaTab(page)
      .waitFor({ state: 'visible', timeout: HELP_PANEL_TABS_LOAD_TIMEOUT })
      .then(() => true)
      .catch(() => false);
    test.skip(
      !tabAppeared,
      'Virtual Assistant tab is not enabled in this environment'
    );

    await switchToHelpPanelTab(page, 'Virtual Assistant');

    await expect(chatbotHeader(page)).toBeVisible({
      timeout: VA_MODULE_LOAD_TIMEOUT,
    });
  });

  test('goes fullscreen and restores with the draft kept', async ({ page }) => {
    await expect(fullscreenToggle(page)).toBeVisible();
    await composer(page).fill('half-written question');

    await fullscreenToggle(page).click();
    const viewport = page.viewportSize()!;
    const box = (await page.locator('.pf-chatbot--fullscreen').boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(viewport.width * 0.95);
    expect(box.height).toBeGreaterThanOrEqual(viewport.height * 0.95);

    await restoreToggle(page).click();
    await expect(page.locator('.pf-chatbot--embedded')).toBeVisible();
    await expect(composer(page)).toHaveValue('half-written question');
  });

  test('closes the help panel from fullscreen', async ({ page }) => {
    await fullscreenToggle(page).click();
    await closeChatButton(page).click();

    await expect(helpPanelTitle(page)).not.toBeVisible();
    await expect(page.locator('.pf-chatbot--fullscreen')).toHaveCount(0);
    // Needs the insights-chrome focus-return change.
    await expect(helpTrigger(page)).toBeFocused();
  });
});

// Regression: the floating launcher's fullscreen must keep working.
test.describe('standalone assistant', () => {
  test('toggles fullscreen', async ({ page }) => {
    await disableCookiePrompt(page);
    await page.goto('/', { waitUntil: 'load', timeout: PAGE_LOAD_TIMEOUT });
    await expect(page.getByText('Hi,')).toBeVisible({
      timeout: CHROME_HEADER_LOAD_TIMEOUT,
    });

    const launcher = page.getByRole('button', { name: 'Launch AI assistant' });
    const launcherAppeared = await launcher
      .waitFor({ state: 'visible', timeout: HELP_PANEL_TABS_LOAD_TIMEOUT })
      .then(() => true)
      .catch(() => false);
    test.skip(
      !launcherAppeared,
      'Standalone assistant launcher is not enabled in this environment'
    );

    await launcher.click();
    await fullscreenToggle(page).click({ timeout: VA_MODULE_LOAD_TIMEOUT });
    await expect(page.locator('.pf-chatbot--fullscreen')).toBeVisible();

    await restoreToggle(page).click();
    await expect(page.locator('.pf-chatbot--fullscreen')).toHaveCount(0);

    await closeChatButton(page).click();
    await expect(page.locator('.pf-chatbot')).toHaveCount(0);
  });
});
