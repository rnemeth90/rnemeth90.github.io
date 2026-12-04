import { createApp } from '@backstage/frontend-defaults';
import { SignInPage } from '@backstage/core-components';
import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint } from '@backstage/plugin-app-react';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import techdocsPlugin from '@backstage/plugin-techdocs/alpha';
import { navModule } from './modules/nav';
import { homeModule } from './modules/home';
import { AppRootWrapperBlueprint } from '@backstage/plugin-app-react';
import { UnifiedThemeProvider } from '@backstage/theme';
import { myTheme } from './theme/myTheme';

const signInPage = SignInPageBlueprint.make({
  params: {
    loader: async () => props =>
      <SignInPage {...props} providers={['guest']} />,
  },
});

const themeWrapper = AppRootWrapperBlueprint.make({
  name: 'my-theme',
  params: {
    component: ({ children }) => (
      <UnifiedThemeProvider theme={myTheme}>{children}</UnifiedThemeProvider>
    ),
  },
});

export default createApp({
  features: [
    catalogPlugin,
    techdocsPlugin,
    navModule,
    homeModule,
    createFrontendModule({
      pluginId: 'app',
      extensions: [signInPage, themeWrapper],
    }),
  ],
});
