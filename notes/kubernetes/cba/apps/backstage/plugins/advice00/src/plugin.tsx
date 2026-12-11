import {
  createFrontendPlugin,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { rootRouteRef } from './routes';

export const advice00Plugin = createFrontendPlugin({
  pluginId: 'advice00',
  info: { packageJson: () => import('../package.json') },
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/advice00',
        routeRef: rootRouteRef,
        loader: () => import('./components/TodoPage').then(m => <m.TodoPage />),
      },
    }),
  ],
  routes: {
    root: rootRouteRef,
  },
});
