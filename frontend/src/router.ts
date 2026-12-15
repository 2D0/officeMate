import { type RouteObject, redirect } from "react-router";

import { LoadError } from "@/components/layout/LoadError";
import { Loading } from "@/components/layout/Loading";
import { RootLayout } from "@/components/layout/RootLayout";
import { PATHS } from "@/constants/paths";
import { FIRST_TAB, pathOfTab } from "@/constants/tabs";
import { ChatPage, chatAction, chatLoader } from "@/pages/ChatPage";
import { DepartmentEditPage, departmentEditAction, departmentEditLoader } from "@/pages/DepartmentEditPage";
import { DepartmentsPage, departmentsAction, departmentsLoader } from "@/pages/DepartmentsPage";
import { DocumentsPage, documentsAction, documentsLoader } from "@/pages/DocumentsPage";
import { LeavePage, leaveAction, leaveLoader } from "@/pages/LeavePage";
import { LeaveRequestPage, leaveRequestAction, leaveRequestLoader } from "@/pages/LeaveRequestPage";
import { LoginPage, loginAction } from "@/pages/LoginPage";
import { MorePage, moreAction, moreLoader } from "@/pages/MorePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PeoplePage, peopleLoader } from "@/pages/PeoplePage";
import { ProfilePage, profileAction, profileLoader } from "@/pages/ProfilePage";
import { RoomEditPage, roomEditAction, roomEditLoader } from "@/pages/RoomEditPage";
import { RoomReservePage, roomReserveAction, roomReserveLoader } from "@/pages/RoomReservePage";
import { RoomsManagePage, roomsManageAction, roomsManageLoader } from "@/pages/RoomsManagePage";
import { RoomsPage, roomsAction, roomsLoader } from "@/pages/RoomsPage";
import { SignupPage, signupAction } from "@/pages/SignupPage";

export const routes = [
  {
    Component: RootLayout,
    HydrateFallback: Loading,
    children: [
      { index: true, loader: () => redirect(pathOfTab(FIRST_TAB.id)) },
      { path: PATHS.login, Component: LoginPage, action: loginAction },
      { path: PATHS.signup, Component: SignupPage, action: signupAction },
      {
        ErrorBoundary: LoadError,
        children: [
          { path: PATHS.leave, Component: LeavePage, loader: leaveLoader, action: leaveAction },
          { path: PATHS.leaveRequest, Component: LeaveRequestPage, loader: leaveRequestLoader, action: leaveRequestAction },
          { path: PATHS.rooms, Component: RoomsPage, loader: roomsLoader, action: roomsAction },
          { path: PATHS.roomReserve, Component: RoomReservePage, loader: roomReserveLoader, action: roomReserveAction },
          { path: PATHS.roomsManage, Component: RoomsManagePage, loader: roomsManageLoader, action: roomsManageAction },
          { path: PATHS.roomEdit, Component: RoomEditPage, loader: roomEditLoader, action: roomEditAction },
          { path: PATHS.people, Component: PeoplePage, loader: peopleLoader },
          { path: PATHS.departments, Component: DepartmentsPage, loader: departmentsLoader, action: departmentsAction },
          { path: PATHS.departmentEdit, Component: DepartmentEditPage, loader: departmentEditLoader, action: departmentEditAction },
          { path: PATHS.chat, Component: ChatPage, loader: chatLoader, action: chatAction },
          { path: PATHS.more, Component: MorePage, loader: moreLoader, action: moreAction },
          { path: PATHS.profile, Component: ProfilePage, loader: profileLoader, action: profileAction },
          { path: PATHS.documents, Component: DocumentsPage, loader: documentsLoader, action: documentsAction },
        ],
      },
      { path: "*", Component: NotFoundPage },
    ],
  },
] satisfies RouteObject[];
