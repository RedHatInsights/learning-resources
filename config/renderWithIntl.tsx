import React, { PropsWithChildren, ReactElement } from 'react';
import { RenderOptions, render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

/** Match the English react-intl context provided by the app shell in production. */
export const renderWithIntl = (ui: ReactElement, options: RenderOptions = {}) => {
  const Wrapper = options.wrapper ?? React.Fragment;
  return render(ui, {
    ...options,
    wrapper: ({ children }: PropsWithChildren) => (
      <IntlProvider locale="en" defaultLocale="en">
        <Wrapper>{children}</Wrapper>
      </IntlProvider>
    ),
  });
};
