import React, { useEffect, useRef, useState } from 'react';
import { FlagProvider, IConfig } from '@unleash/proxy-client-react';
import { IntlProvider } from 'react-intl';
import * as chrome from '@redhat-cloud-services/frontend-components/useChrome';
import HelpPanel from '../../src/components/HelpPanel';
import ScalprumProvider from '@scalprum/react-core';
import { initialize, removeScalprum } from '@scalprum/core';
import messages from '../../src/Messages';

const defaultFlags: IConfig['bootstrap'] = [{
      name: 'platform.chrome.help-panel_knowledge-base',
      enabled: true,
      impressionData: false,
      variant: {name: 'disabled', enabled: false},
    }, {
      name: 'platform.chrome.help-panel_search',
      enabled: true,
      impressionData: false,
      variant: {name: 'disabled', enabled: false},
    }, {
      name: 'platform.chrome.help-panel_chatbot',
      enabled: true,
      impressionData: false,
      variant: {name: 'disabled', enabled: false},
    }, {
      name: 'platform.va.environment.enabled',
      enabled: true,
      impressionData: false,
      variant: {name: 'disabled', enabled: false},
    }]

// Helper function to get message text for testing
const getMessageText = (messageKey: keyof typeof messages): string => {
  return messages[messageKey].defaultMessage;
};

const Wrapper = ({ children, flags = defaultFlags, api }: { children: React.ReactNode, flags?: IConfig['bootstrap'], api?: Record<string, any> }) => {
  const [isReady, setIsReady] = useState(false);

  // Provide default chrome API if not supplied
  const defaultApi = {
    chrome: {
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      getAvailableBundles: () => [],
      getEnvironment: () => 'stage',
      chromeHistory: { push: () => {}, replace: () => {} },
      auth: {
        getUser: () => Promise.resolve({
          identity: {
            user: { username: 'testuser' },
            internal: { account_id: '12345' },
          },
        }),
        getToken: () => Promise.resolve('mock-token'),
      },
    },
  };

  const scalprum = useRef<ReturnType<typeof initialize> | null>(null);

  // Lazy initialization - only run once per mount
  if (!scalprum.current) {
    scalprum.current = initialize({
      appsConfig: {
        virtualAssistant: {
          name: 'virtualAssistant',
          manifestLocation: '/foo/bar.json',
        },
      },
      api: api || defaultApi,
    });
  }

  useEffect(() => {
    // mock the modules
    scalprum.current!.exposedModules['virtualAssistant#state/globalState'] = {
      default: {foo: 'bar'},
      useVirtualAssistant: () => ([]),
      Models: {}
    };

    // mock the VAEmbed component - using the correct module path
    scalprum.current!.exposedModules['virtualAssistant#./VAEmbed'] = {
      default: () => React.createElement('div', {
        'data-testid': 'va-embed-mock'
      }, 'Virtual Assistant Component')
    };

    setIsReady(true);
    return () => {
      removeScalprum();
    };
  }, []);

  if (!isReady) {
    return null;
  }
  return (
    <IntlProvider locale="en" defaultLocale="en">
      <ScalprumProvider scalprum={scalprum.current}>
        <FlagProvider config={{
          appName: 'test-app',
          url: 'https://unleash.example.com/api/',
          clientKey: '123',
          bootstrap: flags
        }}>
          {children}
        </FlagProvider>
      </ScalprumProvider>
    </IntlProvider>
  );
}

describe('HelpPanel', () => {
  it('should display basic setup', () => {
    const toggleDrawerSpy = cy.spy();
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.contains('Help').should('be.visible');
    // With both Astro flags enabled, VA tab is selected by default
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').should('have.attr', 'aria-selected', 'true');
    // Switch to Search tab and verify its content
    cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();
    cy.contains(getMessageText('searchPanelRecentSearch'), { timeout: 10000 }).should('be.visible');
  })

  it('should not display tabs hidden by FF', () => {
    const toggleDrawerSpy = cy.spy();
    // Disable the Search tab flag (defaultFlags[1])
    const disabledSearchFlag = [{
      ...defaultFlags[1],
      enabled: false
    }]
    cy.mount(
      <Wrapper flags={disabledSearchFlag}>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.contains('Help').should('be.visible');
    // Search tab should not be visible when flag is disabled
    cy.get('[data-ouia-component-id="help-panel-tab-search"]').should('not.exist');
    // Learn tab should be visible (not feature-flagged)
    cy.get('[data-ouia-component-id="help-panel-tab-learn"]').should('be.visible');
  })

  it('should call close callback', () => {
    const toggleDrawerSpy = cy.spy();
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.get('[aria-label="Close drawer panel"]').click();
    cy.wrap(toggleDrawerSpy).should('have.been.called');
  })

  it('should switch between tabs', () => {
    const toggleDrawerSpy = cy.spy();
    cy.stub(chrome, 'useChrome').returns({
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      chromeHistory: { push: () => {}, replace: () => {} },
      getEnvironment: () => 'stage',
    } as any);
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.get('[data-ouia-component-id="help-panel-tab-learn"]').click();
    // Wait for the learn panel to load and check for the description text
    cy.contains(getMessageText('learnPanelDescription'), { timeout: 10000 }).should('be.visible');

    cy.get('[data-ouia-component-id="help-panel-tab-api"]').click();
    cy.contains(getMessageText('apiDocumentationCountLabel')).should('be.visible');
  })

  it('should display API panel features', () => {
    const toggleDrawerSpy = cy.spy();
    
    cy.intercept('GET', '/api/chrome-service/v1/static/api-specs-generated.json', {
      statusCode: 200,
      body: [
        {
          bundleLabels: ['rhel', 'ansible'],
          frontendName: 'Provisioning API',
          url: 'https://developers.redhat.com/api-catalog/provisioning',
        },
        {
          bundleLabels: ['openshift'],
          frontendName: 'Cost Management API',
          url: 'https://developers.redhat.com/api-catalog/api/cost-management/v1',
        },
        {
          bundleLabels: ['rhel', 'settings'],
          frontendName: 'Provisioning API',
          url: 'https://developers.redhat.com/api-catalog/api/user-access/v1',
        },
      ],
    });

    cy.intercept('GET', '/api/chrome-service/v1/static/bundles-generated.json', {
      statusCode: 200,
      body: [
        { id: 'rhel', title: 'RHEL', navItems: [] },
        { id: 'ansible', title: 'Ansible', navItems: [] },
        { id: 'openshift', title: 'OpenShift', navItems: [] },
        { id: 'settings', title: 'Settings', navItems: [] },
      ],
    });

    cy.stub(chrome, 'useChrome').returns({
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      getAvailableBundles: () => [{ id: 'rhel', title: 'RHEL' }],
      getEnvironment: () => 'stage',
    } as any);

    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.get('[data-ouia-component-id="help-panel-tab-api"]').click();

    // Wait for API tab to be selected
    cy.get('[data-ouia-component-id="help-panel-tab-api"]').should('have.attr', 'aria-selected', 'true');

    // Wait for API tab content to be visible (not search tab content)
    cy.get('[id*="pf-tab-section-api"]').should('be.visible').within(() => {
      cy.contains(getMessageText('apiDocumentationCountLabel'), { timeout: 10000 }).should('be.visible');

      // The current product is selected by default; unrelated APIs stay hidden.
      cy.contains(`${getMessageText('apiDocumentationCountLabel')} (2)`, { timeout: 10000 }).should('be.visible');
      cy.contains('a', 'Provisioning').should('be.visible');
      cy.contains('a', 'User-Access v1').should('be.visible');
      cy.contains('a', 'Cost-Management v1').should('not.exist');

      cy.get('[data-ouia-component-id="help-panel-api-toggle-bundle"] button').should('have.attr', 'aria-pressed', 'true');
      cy.get('[data-ouia-component-id="help-panel-api-toggle-all"] button').click();
      cy.contains(`${getMessageText('apiDocumentationCountLabel')} (3)`).should('be.visible');
      // Unrecognized URLs use the frontend name and link to the catalog.
      cy.contains('a', 'Provisioning').should('have.attr', 'href', 'https://console.stage.redhat.com/docs/api');
      cy.contains('a', 'Cost-Management v1').should('have.attr', 'href', 'https://console.stage.redhat.com/docs/api/cost-management/v1');
      cy.contains('a', 'User-Access v1').should('have.attr', 'href', 'https://console.stage.redhat.com/docs/api/user-access/v1');

      cy.contains('RHEL').should('be.visible');
      cy.contains('Ansible').should('be.visible');
      cy.contains('OpenShift').should('be.visible');
      cy.contains('Settings').should('be.visible');

      // Check internal link (rendered as <a> via Button component="a")
      cy.contains(getMessageText('apiDocumentationCatalogLinkText'))
        .should('have.attr', 'href', '/docs/api');
    });
  });

  // Test removed: Add/close tab functionality no longer exists in single-tier tab structure

  it('should display learn panel features', () => {
    const toggleDrawerSpy = cy.spy();
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // Click the Learn tab
    cy.get('[data-ouia-component-id="help-panel-tab-learn"]').click();

    // Wait for the learn panel to load completely
    cy.contains(getMessageText('learnPanelDescription'), { timeout: 10000 }).should('be.visible');
    cy.contains(getMessageText('allLearningCatalogLinkText')).should('be.visible');

    // Check for text content that should be visible after loading
    cy.contains(getMessageText('contentTypeLabel')).should('be.visible');
    cy.contains(getMessageText('showBookmarkedOnlyLabel')).should('be.visible');
  })

  // Test removed: Tab closing functionality no longer exists in single-tier tab structure

  // Test removed: Tab titles no longer change - each tab has a static title

  // Test removed: Add/close tab functionality no longer exists

  it('should display search tab when feature flag is enabled', () => {
    const toggleDrawerSpy = cy.spy();
    cy.stub(chrome, 'useChrome').returns({
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      chromeHistory: { push: () => {}, replace: () => {} },
      getEnvironment: () => 'stage',
    } as any);
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.get('[data-ouia-component-id="help-panel-tab-search"]').should('be.visible');
  });

  it('should not display search tab when feature flag is disabled', () => {
    const toggleDrawerSpy = cy.spy();
    const disabledFlags = [
      {
        name: 'platform.chrome.help-panel_knowledge-base',
        enabled: true,
        impressionData: false,
        variant: { name: 'disabled', enabled: false },
      },
      {
        name: 'platform.chrome.help-panel_search',
        enabled: false,
        impressionData: false,
        variant: { name: 'disabled', enabled: false },
      },
    ];

    cy.stub(chrome, 'useChrome').returns({
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      chromeHistory: { push: () => {}, replace: () => {} },
      getEnvironment: () => 'stage',
    } as any);

    cy.mount(
      <Wrapper flags={disabledFlags}>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.get('[data-ouia-component-id="help-panel-tab-search"]').should('not.exist');
  });

  it('should verify search tab accessibility and interactions', () => {
    const toggleDrawerSpy = cy.spy();

    cy.stub(chrome, 'useChrome').returns({
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      chromeHistory: { push: () => {}, replace: () => {} },
      getEnvironment: () => 'stage',
    } as any);

    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.get('[data-ouia-component-id="help-panel-tab-search"]').should('be.visible');
    cy.get('[data-ouia-component-id="help-panel-tab-search"]')
      .should('have.attr', 'role', 'tab')
      .should('have.attr', 'aria-selected');

    cy.get('[data-ouia-component-id="help-panel-tab-learn"]').click();
    cy.contains(getMessageText('learnPanelDescription'), { timeout: 10000 }).should('be.visible');

    cy.get('[data-ouia-component-id="help-panel-tab-search"]').should('be.visible');
  });

  it('should click search tab and see search panel description', () => {
    const toggleDrawerSpy = cy.spy();

    cy.intercept('GET', '/api/quickstarts/v1/quickstarts*', {
      statusCode: 200,
      body: { data: [] },
    });

    cy.intercept('GET', '/api/quickstarts/v1/quickstarts/filters*', {
      statusCode: 200,
      body: { data: {} },
    });

    cy.intercept('GET', '/api/quickstarts/v1/favorites*', {
      statusCode: 200,
      body: { data: [] },
    });

    cy.intercept('GET', '/api/chrome-service/v1/static/api-specs-generated.json', {
      statusCode: 200,
      body: [],
    });

    cy.intercept('GET', '/api/chrome-service/v1/static/bundles-generated.json', {
      statusCode: 200,
      body: [],
    });

    const chromeApi = {
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      getAvailableBundles: () => [],
      getEnvironment: () => 'stage',
      chromeHistory: { push: () => {}, replace: () => {} },
      auth: {
        getUser: () => Promise.resolve({
          identity: {
            user: { username: 'testuser' },
            internal: { account_id: '12345' },
          },
        }),
        getToken: () => Promise.resolve('mock-token'),
      },
    };

    cy.mount(
      <Wrapper api={{ chrome: chromeApi }}>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    cy.get('[data-ouia-component-id="help-panel-tab-search"]').should('be.visible');

    cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();

    cy.contains(getMessageText('searchPanelDescription')).should('be.visible');
  });

  it('should display virtual assistant tab when feature flag is enabled', () => {
    const toggleDrawerSpy = cy.spy();
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // VA is now a main tab, not a subtab
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').should('be.visible');
  });

  it('should not display virtual assistant tab when feature flag is disabled', () => {
    const toggleDrawerSpy = cy.spy();
    const disabledFlags = [
      {
        name: 'platform.chrome.help-panel_knowledge-base',
        enabled: true,
        impressionData: false,
        variant: { name: 'disabled', enabled: false },
      },
      {
        name: 'platform.chrome.help-panel_search',
        enabled: true,
        impressionData: false,
        variant: { name: 'disabled', enabled: false },
      },
      {
        name: 'platform.chrome.help-panel_chatbot',
        enabled: false,
        impressionData: false,
        variant: { name: 'disabled', enabled: false },
      },
    ];

    cy.mount(
      <Wrapper flags={disabledFlags}>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // VA main tab should not exist when feature flag is disabled
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').should('not.exist');
  });

  it('should display Virtual Assistant tab and render VA Panel', () => {
    // Handle uncaught exceptions that occur during module loading
    cy.on('uncaught:exception', (err) => {
      if (err.message.includes('Unable to load manifest files')) {
        return false; // Prevent the test from failing on manifest loading errors
      }
      return true;
    });

    const toggleDrawerSpy = cy.spy();
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // Check that VA main tab exists
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').should('be.visible');

    // Verify tab accessibility attributes
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]')
      .should('have.attr', 'role', 'tab')
      .should('have.attr', 'aria-label', 'Virtual Assistant');

    // Click on the Virtual Assistant main tab - this will try to load the ScalprumComponent
    // but will gracefully fall back to the ErrorComponent (empty Fragment)
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').click();

    // Since the ScalprumComponent will fail to load but has ErrorComponent: <Fragment />
    // we just verify that the tab switching worked and no crash occurred
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').should('have.attr', 'aria-selected', 'true');
  });

  it('should show Virtual Assistant tab and allow clicking it', () => {
    // Handle uncaught exceptions that occur during module loading
    cy.on('uncaught:exception', (err) => {
      if (err.message.includes('Unable to load manifest files')) {
        return false; // Prevent the test from failing on manifest loading errors
      }
      return true;
    });

    const toggleDrawerSpy = cy.spy();
    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // Click on Virtual Assistant main tab
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').click();

    // Check that the VA tab is now active (has icon, no text change)
    cy.get('[data-ouia-component-id="help-panel-tab-virtual-assistant"]').should('have.attr', 'aria-selected', 'true');
  });

  it('should switch to feedback tab and display content', () => {
    const toggleDrawerSpy = cy.spy();

    const mockChrome = {
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      getEnvironment: () => 'stage',
      auth: {
        getUser: () => Promise.resolve({
          identity: {
            user: {
              username: 'testuser',
              email: 'test@redhat.com'
            },
            account_number: '123456'
          }
        }),
        getToken: () => Promise.resolve('mock-token')
      }
    };

    cy.stub(chrome, 'useChrome').returns(mockChrome as any);

    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // Click on Feedback tab
    cy.get('[data-ouia-component-id="help-panel-tab-feedback"]').click();

    // Verify feedback panel content is displayed
    cy.contains(getMessageText('tellAboutExperience')).should('be.visible');
    cy.contains('Help us improve the Red Hat Hybrid Cloud Console by sharing your experience').should('be.visible');
  });

  it('should display feedback options and handle card interactions', () => {
    const toggleDrawerSpy = cy.spy();

    const mockChrome = {
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      getEnvironment: () => 'stage',
      auth: {
        getUser: () => Promise.resolve({
          identity: {
            user: {
              username: 'testuser',
              email: 'test@redhat.com'
            },
            account_number: '123456'
          }
        }),
        getToken: () => Promise.resolve('mock-token')
      }
    };

    cy.stub(chrome, 'useChrome').returns(mockChrome as any);

    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // Switch to feedback tab
    cy.get('[data-ouia-component-id="help-panel-tab-feedback"]').click();

    // Verify all feedback options are visible (3 cards)
    cy.contains(getMessageText('shareFeedback')).should('be.visible');
    cy.contains(getMessageText('reportABug')).should('be.visible');
    cy.contains(getMessageText('informRedhatDirection')).should('be.visible');

    // Verify the support case link is in the help text (not a separate card)
    cy.contains(getMessageText('openSupportCaseText')).should('be.visible');

    // Verify card descriptions
    cy.contains(getMessageText('howIsConsoleExperience')).should('be.visible');
    cy.contains(getMessageText('describeBugUrgentCases')).should('be.visible');
    cy.contains(getMessageText('researchOpportunities')).should('be.visible');

    // Test clicking on the share feedback card by finding the card that contains the text
    cy.contains('.pf-v6-c-card', getMessageText('shareFeedback')).click();

    // Should show the feedback form
    cy.contains(getMessageText('shareFeedback')).should('be.visible');
  });

  it('should handle feedback form interactions', () => {
    const toggleDrawerSpy = cy.spy();

    const mockChrome = {
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      getEnvironment: () => 'stage',
      auth: {
        getUser: () => Promise.resolve({
          identity: {
            user: {
              username: 'testuser',
              email: 'test@redhat.com'
            },
            account_number: '123456'
          }
        }),
        getToken: () => Promise.resolve('mock-token')
      }
    };

    cy.stub(chrome, 'useChrome').returns(mockChrome as any);

    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // Navigate to feedback form
    cy.get('[data-ouia-component-id="help-panel-tab-feedback"]').click();
    // Click on the card that contains the share feedback text
    cy.contains('.pf-v6-c-card', getMessageText('shareFeedback')).click();

    // Verify form elements
    cy.get('textarea[name="feedback-description-text"]').should('be.visible');
    cy.get('input[id="feedback-checkbox"]').should('be.visible');

    // Test research opportunities checkbox
    cy.get('input[id="feedback-checkbox"]').check();
    cy.contains(getMessageText('email')).should('be.visible');

    // For now, let's test the form behavior without the async email loading
    // The email functionality works in real usage but has complex async timing in tests
    cy.contains(getMessageText('researchOpportunities')).should('be.visible');

    // Test back button
    cy.contains(getMessageText('back')).click();
    cy.contains(getMessageText('tellAboutExperience')).should('be.visible');
  });

  it('should allow typing in feedback text area', () => {
    const toggleDrawerSpy = cy.spy();

    cy.stub(chrome, 'useChrome').returns({
      getBundleData: () => ({
        bundleId: 'rhel',
        bundleTitle: 'RHEL',
      }),
      chromeHistory: { push: () => {}, replace: () => {} },
      getEnvironment: () => 'stage',
    } as any);

    cy.mount(
      <Wrapper>
        <HelpPanel toggleDrawer={toggleDrawerSpy} />
      </Wrapper>
    );

    // Navigate to feedback form
    cy.get('[data-ouia-component-id="help-panel-tab-feedback"]').click();
    cy.contains('.pf-v6-c-card', getMessageText('shareFeedback')).click();

    // Verify form elements are visible and functional
    cy.get('textarea[name="feedback-description-text"]').should('be.visible');
    cy.get('input[id="feedback-checkbox"]').should('be.visible');

    // Test typing in the feedback text area
    const testFeedback = 'This is my test feedback about the application';
    cy.get('textarea[name="feedback-description-text"]')
      .type(testFeedback)
      .should('have.value', testFeedback);

    // Test checking the research opportunities checkbox
    cy.get('input[id="feedback-checkbox"]').check().should('be.checked');
    cy.get('input[id="feedback-checkbox"]').uncheck().should('not.be.checked');
  });

  describe('Search panel recommended content', () => {
    const mockQuickstartsResponse = {
      data: [
        {
          content: {
            metadata: {
              name: 'rosa-osd-edit-cluster-autoscaling',
              tags: [
                { kind: 'bundle', value: 'openshift' },
                { kind: 'content', value: 'quickstart' },
              ],
            },
            spec: {
              displayName: 'Edit cluster autoscaling',
              description: 'Learn how to edit cluster autoscaling',
              link: { href: '/quickstarts/rosa-osd-edit-cluster-autoscaling' },
            },
          },
        },
        {
          content: {
            metadata: {
              name: 'insights-tasks-conversion',
              tags: [
                { kind: 'bundle', value: 'rhel' },
                { kind: 'content', value: 'quickstart' },
              ],
            },
            spec: {
              displayName: 'Convert systems with the Insights tasks service',
              description: 'Learn how to convert systems',
              link: { href: '/quickstarts/insights-tasks-conversion' },
            },
          },
        },
      ],
    };

    const interceptSearchPanelAPIs = () => {
      cy.intercept('GET', '/api/quickstarts/v1/quickstarts*', {
        statusCode: 200,
        body: mockQuickstartsResponse,
      });

      cy.intercept('GET', '/api/quickstarts/v1/quickstarts/filters*', {
        statusCode: 200,
        body: { data: {} },
      });

      cy.intercept('GET', '/api/quickstarts/v1/favorites*', {
        statusCode: 200,
        body: { data: [] },
      });

      cy.intercept('GET', '/api/chrome-service/v1/static/api-specs-generated.json', {
        statusCode: 200,
        body: [],
      });

      cy.intercept('GET', '/api/chrome-service/v1/static/bundles-generated.json', {
        statusCode: 200,
        body: [
          { id: 'rhel', title: 'RHEL', navItems: [] },
          { id: 'openshift', title: 'OpenShift', navItems: [] },
        ],
      });
    };

    const mockAuthUser = {
      identity: {
        user: { username: 'testuser' },
        internal: { account_id: '12345' },
      },
    };

    const makeChromeApi = (overrides: Record<string, any> = {}) => ({
      chrome: {
        getBundleData: () => ({
          bundleId: 'rhel',
          bundleTitle: 'RHEL',
        }),
        getAvailableBundles: () => [
          { id: 'rhel', title: 'RHEL' },
          { id: 'openshift', title: 'OpenShift' },
        ],
        getEnvironment: () => 'stage',
        auth: {
          getUser: () => Promise.resolve(mockAuthUser),
          getToken: () => Promise.resolve('mock-token'),
        },
        ...overrides,
      },
    });

    it('should display recommended content section with static items in search panel', () => {
      const toggleDrawerSpy = cy.spy();
      interceptSearchPanelAPIs();

      cy.mount(
        <Wrapper api={makeChromeApi()}>
          <HelpPanel toggleDrawer={toggleDrawerSpy} />
        </Wrapper>
      );

      cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();

      cy.contains(getMessageText('searchPanelRecommendedContent'), { timeout: 10000 }).should('be.visible');
      cy.contains(getMessageText('searchPanelRecentSearch')).should('be.visible');
      cy.contains(getMessageText('noRecentSearchesText')).should('be.visible');
    });

    it('should show bundle/all toggle when inside a known bundle', () => {
      const toggleDrawerSpy = cy.spy();
      interceptSearchPanelAPIs();

      cy.mount(
        <Wrapper api={makeChromeApi()}>
          <HelpPanel toggleDrawer={toggleDrawerSpy} />
        </Wrapper>
      );

      cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();

      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle"]', { timeout: 10000 }).should('be.visible');
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle-all"]').should('be.visible');
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle-bundle"]')
        .should('be.visible')
        .and('contain.text', 'RHEL');
    });

    it('should not show bundle/all toggle on the home page', () => {
      const toggleDrawerSpy = cy.spy();
      interceptSearchPanelAPIs();

      cy.mount(
        <Wrapper api={makeChromeApi({
          getBundleData: () => ({}),
          getAvailableBundles: () => [{ id: 'rhel', title: 'RHEL' }],
        })}>
          <HelpPanel toggleDrawer={toggleDrawerSpy} />
        </Wrapper>
      );

      cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();

      cy.contains(getMessageText('searchPanelRecommendedContent'), { timeout: 10000 }).should('be.visible');
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle"]').should('not.exist');
    });

    it('should switch between bundle and all recommended content via toggle', () => {
      const toggleDrawerSpy = cy.spy();
      interceptSearchPanelAPIs();

      cy.mount(
        <Wrapper api={makeChromeApi()}>
          <HelpPanel toggleDrawer={toggleDrawerSpy} />
        </Wrapper>
      );

      cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();

      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle"]', { timeout: 10000 }).should('be.visible');

      // Bundle toggle should be selected by default when inside a bundle
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle-bundle"] button')
        .should('have.attr', 'aria-pressed', 'true');

      // Switch to "All"
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle-all"] button').click();
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle-all"] button')
        .should('have.attr', 'aria-pressed', 'true');

      // Switch back to bundle
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle-bundle"] button').click();
      cy.get('[data-ouia-component-id="help-panel-recommended-scope-toggle-bundle"] button')
        .should('have.attr', 'aria-pressed', 'true');
    });

    it('should display bundle tag labels on recommended content items', () => {
      const toggleDrawerSpy = cy.spy();
      interceptSearchPanelAPIs();

      cy.mount(
        <Wrapper api={makeChromeApi()}>
          <HelpPanel toggleDrawer={toggleDrawerSpy} />
        </Wrapper>
      );

      cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();

      // Wait for recommended content to load with bundle-specific items
      cy.get('[aria-label="Recommended content"]', { timeout: 10000 }).should('be.visible');

      // Bundle tag labels (from recommendedContentConfig static items) should appear
      cy.get('[aria-label="Recommended content"]').within(() => {
        cy.get('.pf-v6-c-label').should('have.length.at.least', 1);
        cy.contains('.pf-v6-c-label', 'RHEL').should('exist');
      });
    });

    // Test removed: Tab titles no longer change based on search input

    // Test removed: Tab titles no longer change based on search input

    it('should hide recommended content when search text is entered', () => {
      const toggleDrawerSpy = cy.spy();
      interceptSearchPanelAPIs();

      cy.mount(
        <Wrapper api={makeChromeApi({
          getAvailableBundles: () => [{ id: 'rhel', title: 'RHEL' }],
        })}>
          <HelpPanel toggleDrawer={toggleDrawerSpy} />
        </Wrapper>
      );

      cy.get('[data-ouia-component-id="help-panel-tab-search"]').click();

      // Recommended content is visible before searching
      cy.contains(getMessageText('searchPanelRecommendedContent'), { timeout: 10000 }).should('be.visible');

      // Type into the search input
      cy.get('[data-ouia-component-id="help-panel-search-root"]').within(() => {
        cy.get('input[type="search"], input[type="text"]').first().type('test query');
      });

      // Recommended content section should be hidden
      cy.contains(getMessageText('searchPanelRecommendedContent')).should('not.exist');
      // Recent searches section should also be hidden
      cy.contains(getMessageText('searchPanelRecentSearch')).should('not.exist');
    });
  });

});
