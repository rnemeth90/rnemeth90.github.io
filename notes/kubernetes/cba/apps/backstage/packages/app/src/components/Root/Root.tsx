import {
  Content,
  Sidebar,
  SidebarDivider,
  SidebarGroup,
  SidebarItem,
  SidebarPage,
  SidebarScrollWrapper,
  SidebarSpace,
  SidebarSubmenu,
  SidebarSubmenuItem,
} from '@backstage/core-components';
import { SidebarSearchModal } from '@backstage/plugin-search';
import { NotificationsSidebarItem } from '@backstage/plugin-notifications';
import { UserSettingsSignInAvatar } from '@backstage/plugin-user-settings';
import MenuIcon from '@material-ui/icons/Menu';
import SearchIcon from '@material-ui/icons/Search';
import HomeIcon from '@material-ui/icons/Home';
import CatalogIcon from '@material-ui/icons/Category';
import CreateIcon from '@material-ui/icons/AddBox';
import DocsIcon from '@material-ui/icons/Description';
import ApiIcon from '@material-ui/icons/Code';
import PeopleIcon from '@material-ui/icons/People';
import { PropsWithChildren } from 'react';
import { SidebarLogo } from '../../modules/nav/SidebarLogo';

export const Root = ({ children }: PropsWithChildren<{}>) => (
  <SidebarPage>
    <Sidebar>
      <SidebarLogo />
      <SidebarGroup label="Search" icon={<SearchIcon />} to="/search">
        <SidebarSearchModal />
      </SidebarGroup>
      <SidebarDivider />
      <SidebarGroup label="Menu" icon={<MenuIcon />}>
        <SidebarItem icon={HomeIcon} to="/home" text="Home" />
        <SidebarItem icon={CatalogIcon} to="/catalog" text="Catalog">
          <SidebarSubmenu title="Catalog">
            <SidebarSubmenuItem
              title="Domains"
              to="/catalog?filters[kind]=domain"
            />
            <SidebarSubmenuItem
              title="Systems"
              to="/catalog?filters[kind]=system"
            />
            <SidebarSubmenuItem
              title="Components"
              to="/catalog?filters[kind]=component"
            />
            <SidebarSubmenuItem title="APIs" to="/catalog?filters[kind]=api" />
            <SidebarDivider />
            <SidebarSubmenuItem
              title="Resources"
              to="/catalog?filters[kind]=resource"
            />
          </SidebarSubmenu>
        </SidebarItem>
        <SidebarDivider />
        <SidebarItem
          icon={PeopleIcon}
          to="/catalog?filters[kind]=user"
          text="Users"
        />
        <SidebarItem
          icon={PeopleIcon}
          to="/catalog?filters[kind]=group"
          text="Groups"
        />
        <SidebarItem icon={CreateIcon} to="/create" text="Create" />
        <SidebarItem icon={DocsIcon} to="/docs" text="TechDocs" />
        <SidebarItem icon={ApiIcon} to="/api-docs" text="API Docs" />
        <SidebarItem icon={CatalogIcon} to="/advice00" text="Advice" />
        <SidebarScrollWrapper>
          <SidebarItem icon={CatalogIcon} to="/catalog-import" text="Import" />
          <SidebarItem
            icon={CatalogIcon}
            to="/catalog-graph"
            text="Catalog Graph"
          />
        </SidebarScrollWrapper>
      </SidebarGroup>
      <SidebarSpace />
      <SidebarDivider />
      <NotificationsSidebarItem />
      <SidebarDivider />
      <SidebarGroup
        label="Settings"
        icon={<UserSettingsSignInAvatar />}
        to="/settings"
      >
        <SidebarItem icon={HomeIcon} to="/settings" text="User Settings" />
      </SidebarGroup>
    </Sidebar>
    <Content>{children}</Content>
  </SidebarPage>
);
