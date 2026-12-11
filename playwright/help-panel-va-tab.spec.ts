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

  test('shows the embedded toolbar without a chat-level close', async ({
    page,
  }) => {
    await expect(page.locator('.pf-chatbot--embedded')).toBeVisible();
    await expect(fullscreenToggle(page)).toBeVisible();
    await expect(closeChatButton(page)).toHaveCount(0);
  });

  test('keeps the same chat and unsent draft across fullscreen and restore', async ({
    page,
  }) => {
    await composer(page).fill('half-written question');
    await page
      .locator('#ai-chatbot')
      .evaluate((el) => ((window as any).__vaChatNode = el));

    await fullscreenToggle(page).click();
    await expect(page.locator('.pf-chatbot--fullscreen')).toBeVisible();
    await expect(composer(page)).toHaveValue('half-written question');

    await restoreToggle(page).click();
    await expect(page.locator('.pf-chatbot--embedded')).toBeVisible();
    await expect(composer(page)).toHaveValue('half-written question');

    // Same DOM node: the chat was not remounted.
    const sameNode = await page
      .locator('#ai-chatbot')
      .evaluate((el) => el === (window as any).__vaChatNode);
    expect(sameNode).toBe(true);
  });

  test('switches to fullscreen and restores embedded mode', async ({
    page,
  }) => {
    await fullscreenToggle(page).click();

    await expect(page.locator('.pf-chatbot--fullscreen')).toBeVisible();
    const viewport = page.viewportSize();
    const fullscreenBox = await page
      .locator('.pf-chatbot--fullscreen')
      .boundingBox();
    expect(viewport).not.toBeNull();
    expect(fullscreenBox).not.toBeNull();
    expect(fullscreenBox!.width).toBeGreaterThanOrEqual(viewport!.width * 0.95);
    expect(fullscreenBox!.height).toBeGreaterThanOrEqual(
      viewport!.height * 0.95
    );
    await expect(restoreToggle(page)).toBeVisible();
    await expect(closeChatButton(page)).toBeVisible();
    await expect(restoreToggle(page)).toBeFocused();

    await restoreToggle(page).click();

    await expect(page.locator('.pf-chatbot--embedded')).toBeVisible();
    await expect(fullscreenToggle(page)).toBeVisible();
    await expect(closeChatButton(page)).toHaveCount(0);
    await expect(fullscreenToggle(page)).toBeFocused();
  });

  test('closes the help panel from the fullscreen toolbar', async ({
    page,
  }) => {
    await fullscreenToggle(page).click();
    await expect(page.locator('.pf-chatbot--fullscreen')).toBeVisible();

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
    await expect(page.locator('.pf-chatbot')).toBeVisible({
      timeout: VA_MODULE_LOAD_TIMEOUT,
    });

    await fullscreenToggle(page).click();
    await expect(page.locator('.pf-chatbot--fullscreen')).toBeVisible();

    await restoreToggle(page).click();
    await expect(page.locator('.pf-chatbot--fullscreen')).toHaveCount(0);

    await closeChatButton(page).click();
    await expect(page.locator('.pf-chatbot')).toHaveCount(0);
  });
});
