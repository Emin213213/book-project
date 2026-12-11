import type { RouteObject } from "react-router-dom";

import { ACCESS_PERMISSION } from "@/modules/access";
import RolesPage from "@/pages/admin/access/RolesPage";
import { AuthorDetailPage } from "@/pages/admin/author-detail";
import { AuthorsPage } from "@/pages/admin/authors";
import { BookAddPage } from "@/pages/admin/book-add";
import { BookEditPage } from "@/pages/admin/book-edit";
import { BooksListPage } from "@/pages/admin/books-list";
import { CategoriesPage } from "@/pages/admin/categories";
import { DashboardPage } from "@/pages/admin/dashboard";
import { DiscountsPage } from "@/pages/admin/discounts";
import { FulfillmentPage } from "@/pages/admin/fulfillment";
import { ManagersPage } from "@/pages/admin/managers";
import { OrderDetailPage } from "@/pages/admin/order-detail";
import { OrdersPage } from "@/pages/admin/orders";
import { SettingsPage } from "@/pages/admin/settings";
import { SupplierOrdersPage } from "@/pages/admin/supplier-orders";
import { SuppliersListPage } from "@/pages/admin/suppliers-list";
import { UserDetailPage } from "@/pages/admin/user-detail";

import AdminLayout from "../layouts/AdminLayout";
import AccessBoundary from "./AccessBoundary";

export const adminRoutes: RouteObject = {
  path: "admin",
  element: <AdminLayout />,
  children: [
    { index: true, element: <DashboardPage /> },
    {
      path: "books",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.VIEW_BOOKS}>
          <BooksListPage />
        </AccessBoundary>
      ),
    },
    {
      path: "books/add",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.CREATE_BOOKS}>
          <BookAddPage />
        </AccessBoundary>
      ),
    },
    {
      path: "books/:slug/edit",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.UPDATE_BOOKS}>
          <BookEditPage />
        </AccessBoundary>
      ),
    },
    {
      path: "categories",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.VIEW_CATEGORIES}>
          <CategoriesPage />
        </AccessBoundary>
      ),
    },
    {
      path: "authors",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.VIEW_AUTHORS}>
          <AuthorsPage />
        </AccessBoundary>
      ),
    },
    {
      path: "authors/:id",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.VIEW_AUTHORS}>
          <AuthorDetailPage />
        </AccessBoundary>
      ),
    },
    { path: "orders", element: <OrdersPage /> },
    { path: "orders/:id", element: <OrderDetailPage /> },
    { path: "discounts", element: <DiscountsPage /> },
    { path: "suppliers", element: <SuppliersListPage /> },
    { path: "suppliers/orders", element: <SupplierOrdersPage /> },
    { path: "fulfillment", element: <FulfillmentPage /> },
    {
      path: "managers",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.VIEW_USERS}>
          <ManagersPage />
        </AccessBoundary>
      ),
    },
    {
      path: "managers/:id",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.UPDATE_USERS}>
          <UserDetailPage />
        </AccessBoundary>
      ),
    },
    { path: "settings", element: <SettingsPage /> },
    {
      path: "roles",
      element: (
        <AccessBoundary permission={ACCESS_PERMISSION.VIEW_ROLES}>
          <RolesPage />
        </AccessBoundary>
      ),
    },
  ],
};
