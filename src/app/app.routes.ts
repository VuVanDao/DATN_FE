import { Routes } from '@angular/router';
import { adminGuard } from './presentation/guards/admin.guard';
import { authGuard } from './presentation/guards/auth.guard';
import { guestGuard } from './presentation/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./presentation/layouts/main-layout/main.layout').then((m) => m.MainLayout),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'home-page',
        pathMatch: 'full',
      },
      {
        path: 'home-page',
        loadComponent: () => import('./presentation/pages/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./presentation/pages/profile/profile.page').then((m) => m.ProfilePage),
      },
      {
        path: 'change-password',
        loadComponent: () =>
          import('./presentation/pages/change-password/change-password.page').then(
            (m) => m.ChangePasswordPage,
          ),
      },
      {
        path: 'workspaces',
        loadComponent: () =>
          import('./presentation/pages/workspaces/workspaces.page').then((m) => m.WorkspacesPage),
      },
      {
        path: 'workspaces/:slug',
        loadComponent: () =>
          import('./presentation/pages/workspaces/workspace-detail/workspace-detail.page').then(
            (m) => m.WorkspaceDetailPage,
          ),
      },
      {
        path: 'workspaces/:workspaceId/projects/:projectKey',
        loadComponent: () =>
          import('./presentation/pages/project/project-detail/project-detail.page').then(
            (m) => m.ProjectDetailPage,
          ),
      },
      {
        path: 'projects/:projectKey',
        loadComponent: () =>
          import('./presentation/pages/project/project-detail/project-detail.page').then(
            (m) => m.ProjectDetailPage,
          ),
      },
      {
        path: 'boards/:boardSlug',
        loadComponent: () =>
          import('./presentation/pages/board/board-detail/board-detail.page').then(
            (m) => m.BoardDetailPage,
          ),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
          {
            path: '',
            redirectTo: 'overview',
            pathMatch: 'full',
          },
          {
            path: 'overview',
            loadComponent: () =>
              import('./presentation/pages/admin/overview/admin-overview.page').then(
                (m) => m.AdminOverviewPage,
              ),
          },
          {
            path: 'users',
            loadComponent: () =>
              import('./presentation/pages/admin/users/admin-manage-users.page').then(
                (m) => m.AdminManageUserPage,
              ),
          },
          {
            path: 'workspaces',
            loadComponent: () =>
              import('./presentation/pages/admin/workspaces/admin-workspaces.page').then(
                (m) => m.AdminWorkspacesPage,
              ),
          },
          {
            path: 'workspaces/:id',
            loadComponent: () =>
              import(
                './presentation/pages/admin/workspaces/detail/admin-workspace-detail.page'
              ).then((m) => m.AdminWorkspaceDetailPage),
          },
          {
            path: 'security',
            loadComponent: () =>
              import('./presentation/pages/admin/security/admin-security.page').then(
                (m) => m.AdminSecurityPage,
              ),
          },
        ],
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./presentation/layouts/auth-layout/auth.layout').then((m) => m.AuthLayout),
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
      {
        path: 'login',
        loadComponent: () =>
          import('./presentation/pages/auth/login/login.page').then((m) => m.LoginPage),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./presentation/pages/auth/register/register.page').then((m) => m.RegisterPage),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./presentation/pages/auth/forgot-password/forgot-password.page').then(
            (m) => m.ForgotPasswordPage,
          ),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./presentation/pages/auth/reset-password/reset-password.page').then(
            (m) => m.ResetPasswordPage,
          ),
      },
    ],
  },
];
