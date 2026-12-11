import { createApp } from '@backstage/app-defaults';
import { AppRouter, FlatRoutes } from '@backstage/core-app-api';
import {
  AlertDisplay,
  Content,
  Header,
  MarkdownContent,
  OAuthRequestDialog,
  Page,
  SignInPage,
} from '@backstage/core-components'
import {
  configApiRef,
  createApiFactory,
  githubAuthApiRef,
} from '@backstage/core-plugin-api';
import {
  ScmAuth,
  ScmIntegrationsApi,
  scmAuthApiRef,
  scmIntegrationsApiRef,
} from '@backstage/integration-react';
import { apiDocsPlugin, ApiExplorerPage } from '@backstage/plugin-api-docs';
import {
  catalogGraphPlugin,
  CatalogGraphPage,
} from '@backstage/plugin-catalog-graph';
import {
  catalogImportPlugin,
  CatalogImportPage,
} from '@backstage/plugin-catalog-import';
import {
  catalogPlugin,
  CatalogEntityPage,
  CatalogIndexPage,
  EntityAboutCard,
  EntityLayout,
  EntityLinksCard,
} from '@backstage/plugin-catalog';
import { homePlugin } from '@backstage/plugin-home';
import {
  notificationsPlugin,
  NotificationsPage,
} from '@backstage/plugin-notifications';
import { scaffolderPlugin, ScaffolderPage } from '@backstage/plugin-scaffolder';
import { searchPlugin, SearchPage } from '@backstage/plugin-search';
import { signalsPlugin } from '@backstage/plugin-signals';
import {
  EntityTechdocsContent,
  TechDocsReaderPage,
  techdocsPlugin,
  TechdocsPage,
} from '@backstage/plugin-techdocs';
import {
  userSettingsPlugin,
  UserSettingsPage,
} from '@backstage/plugin-user-settings';
import { githubActionsPlugin,EntityGithubActionsContent } from '@backstage-community/plugin-github-actions';
import {
  advice00LegacyPlugin,
  Advice00Page,
} from '@internal/backstage-plugin-advice00';
import { Navigate, Route } from 'react-router-dom';
import { UnifiedThemeProvider } from '@backstage/theme';
import { Grid } from '@material-ui/core';
import { myTheme } from './theme/myTheme';
import { Root } from './components/Root/Root';
import { AdvicePage } from '@internal/backstage-plugin-advice';

const app = createApp({
  apis: [
    createApiFactory({
      api: scmAuthApiRef,
      deps: { githubAuthApi: githubAuthApiRef },
      factory: ({ githubAuthApi }) => ScmAuth.forGithub(githubAuthApi),
    }),
    createApiFactory({
      api: scmIntegrationsApiRef,
      deps: { configApi: configApiRef },
      factory: ({ configApi }) => ScmIntegrationsApi.fromConfig(configApi),
    }),
  ],
  plugins: [
    apiDocsPlugin,
    catalogGraphPlugin,
    catalogImportPlugin,
    catalogPlugin,
    githubActionsPlugin,
    homePlugin,
    notificationsPlugin,
    scaffolderPlugin,
    searchPlugin,
    signalsPlugin,
    techdocsPlugin,
    userSettingsPlugin,
    advice00LegacyPlugin,
  ],
  components: {
    SignInPage: props => (
      <SignInPage
        {...props}
        providers={[
          'guest',
          {
            id: 'github-auth-provider',
            title: 'github',
            message: 'Sign in using Github',
            apiRef: githubAuthApiRef,
          },
        ]}
      />
    ),
    ThemeProvider: ({ children }) => (
      <UnifiedThemeProvider theme={myTheme}>{children}</UnifiedThemeProvider>
    ),
  },
  bindRoutes({ bind }) {
    bind(catalogPlugin.externalRoutes, {
      createComponent: scaffolderPlugin.routes.root,
      createFromTemplate: scaffolderPlugin.routes.selectedTemplate,
      viewTechDoc: techdocsPlugin.routes.docRoot,
    });
    bind(scaffolderPlugin.externalRoutes, {
      registerComponent: catalogPlugin.routes.catalogIndex,
      viewTechDoc: techdocsPlugin.routes.docRoot,
    });
  },
});

const welcomeContent = `
Your developer portal — one place to manage software, services, and documentation.

- Browse the [Software Catalog](/catalog)
- Create a project with a [Software Template](/create)
- Read [TechDocs](/docs)
`;

const WelcomePage = () => (
  <Page themeId="home">
    <Header title="Welcome to Backstage" />
    <Content>
      <MarkdownContent content={welcomeContent} />
    </Content>
  </Page>
);

const routes = (
  <FlatRoutes>
    <Route path="/" element={<Navigate to="/catalog" replace />} />
    <Route path="/home" element={<WelcomePage />} />
    <Route path="/catalog" element={<CatalogIndexPage />} />
    <Route
      path="/catalog/:namespace/:kind/:name"
      element={<CatalogEntityPage />}
    >
      <EntityLayout>
        <EntityLayout.Route path="/" title="Overview">
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <EntityAboutCard variant="gridItem" />
            </Grid>
            <Grid item xs={12} md={6}>
              <EntityLinksCard />
            </Grid>
          </Grid>
        </EntityLayout.Route>
        <EntityLayout.Route path="/docs" title="Docs">
          <EntityTechdocsContent />
        </EntityLayout.Route>
        <EntityLayout.Route path="/github-actions" title="GitHub Actions">
          <EntityGithubActionsContent />
        </EntityLayout.Route>
      </EntityLayout>
    </Route>
    <Route path="/catalog-import" element={<CatalogImportPage />} />
    <Route path="/catalog-graph" element={<CatalogGraphPage />} />
    <Route path="/api-docs" element={<ApiExplorerPage />} />
    <Route path="/create" element={<ScaffolderPage />} />
    <Route path="/docs" element={<TechdocsPage />} />
    <Route
      path="/docs/:namespace/:kind/:name/*"
      element={<TechDocsReaderPage />}
    />
    <Route path="/test" element={<ScaffolderPage />} />
    <Route path="/search" element={<SearchPage />} />
    <Route path="/settings" element={<UserSettingsPage />} />
    <Route path="/notifications" element={<NotificationsPage />} />
    <Route path="/advice00" element={<Advice00Page />} />
    <Route path="/advice" element={<AdvicePage />} />
  </FlatRoutes>
);

export default app.createRoot(
  <>
    <AlertDisplay />
    <OAuthRequestDialog />
    <AppRouter>
      <Root>{routes}</Root>
    </AppRouter>
  </>,
);
