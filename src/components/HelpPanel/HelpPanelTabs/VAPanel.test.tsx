import React from 'react';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import VAPanel from './VAPanel';

let capturedProps: { onClose?: () => void; scope?: string; module?: string } =
  {};
jest.mock('@scalprum/react-core', () => ({
  ScalprumComponent: (props: typeof capturedProps) => {
    capturedProps = props;
    return <div data-testid="scalprum-va" />;
  },
}));

describe('VAPanel', () => {
  beforeEach(() => {
    capturedProps = {};
  });

  const renderPanel = (toggleDrawer?: () => void) =>
    render(
      <IntlProvider locale="en">
        <VAPanel setNewActionTitle={jest.fn()} toggleDrawer={toggleDrawer} />
      </IntlProvider>
    );

  it('loads the federated VAEmbed module', () => {
    renderPanel(jest.fn());

    expect(capturedProps.scope).toBe('virtualAssistant');
    expect(capturedProps.module).toBe('./VAEmbed');
  });

  it("hands the Help panel's close callback to the assistant as onClose", () => {
    const toggleDrawer = jest.fn();
    renderPanel(toggleDrawer);

    expect(capturedProps.onClose).toBe(toggleDrawer);
    capturedProps.onClose?.();
    expect(toggleDrawer).toHaveBeenCalledTimes(1);
  });

  it('passes no onClose when the host gave no close callback', () => {
    renderPanel(undefined);

    expect(capturedProps.onClose).toBeUndefined();
  });
});
