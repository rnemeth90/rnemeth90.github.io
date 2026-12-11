import {
  createPlugin,
  createRouteRef as createLegacyRouteRef,
  createRoutableExtension,
} from '@backstage/core-plugin-api';

const rootRouteRef = createLegacyRouteRef({ id: 'advice00-root' });

export const advice00LegacyPlugin = createPlugin({
  id: 'advice00',
  routes: {
    root: rootRouteRef,
  },
});

export const Advice00Page = advice00LegacyPlugin.provide(
  createRoutableExtension({
    name: 'advice00-page',
    component: () => import('./components/TodoPage').then(m => m.TodoPage),
    mountPoint: rootRouteRef,
  }),
);
