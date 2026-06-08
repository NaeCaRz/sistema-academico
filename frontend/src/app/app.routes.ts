import { Routes } from '@angular/router';
import { Home } from './home/home';
import { LoginComponent } from './login/login';
import { LayoutComponent } from './layout/layout';
import { AuthGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { RolesPermissions } from './roles-permissions/roles-permissions';
import { AcademicParameters } from './academic-parameters/academic-parameters';
import { AuditLogs } from './audit-logs/audit-logs';


// Componentes existentes (admin)
import { Dashboard } from './dashboard/dashboard';
import { StudentManagement } from './student-management/student-management';
import { AcademicRecords } from './academic-records/academic-records';
import { AttendanceComponent } from './attendance/attendance';
import { TasksComponent } from './tasks/tasks';
import { AdministrationComponent } from './administration/administration';
import { HelpCenterComponent } from './help-center/help-center';
import { GradeAttendance } from './grade-attendance/grade-attendance';
import { miPanel } from './mi-panel/mi-panel';
import { GradesComponent } from './student-grades/student-grades';
import{UserManagement} from './user-management/user-management'
import { AsignaturaManagement } from './asignatura-management/asignatura-management';
import { ObservacionManagementComponent } from './observacion-management/observacion-management';


export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      // Rutas públicas (dentro del layout)
      { path: 'home', component: Home },
      { path: 'help', component: HelpCenterComponent },
      { path: 'tasks', component: TasksComponent },   // accesible para todos (pero los datos filtrados)
      { path: 'grades', component: GradesComponent },
      { path: 'mipanel', component: miPanel},
      { path: 'asignaturas', component: AsignaturaManagement, canActivate: [adminGuard] },
      { path: 'observaciones', component: ObservacionManagementComponent, canActivate: [AuthGuard] },


      // Administrador
      { path: 'dashboard', component: Dashboard},     
      { path: 'academic-records', component: AcademicRecords},
      { path: 'administration', component: AdministrationComponent },
      { path: 'attendance', component: AttendanceComponent },
      { path: 'students', component: StudentManagement },
      { path: 'users', component: UserManagement, canActivate: [AuthGuard] },
      { path: 'roles-permissions', component: RolesPermissions, canActivate: [adminGuard] },
      { path: 'academic-parameters', component: AcademicParameters, canActivate: [adminGuard] },
      { path: 'audit-logs', component: AuditLogs, canActivate: [adminGuard] },

      // Redirección por defecto (según rol se maneja en el login)
      { path: '', redirectTo: '/home', pathMatch: 'full' },
    ]
  },
  { path: '**', redirectTo: '/login' }
];