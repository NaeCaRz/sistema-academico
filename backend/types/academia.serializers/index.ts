export interface AsignaturaSerializer {
    id?: any;
    nombre: string;
    codigo: string;
    creditos: number;
    carrera: number;
}

export interface AsistenciaSerializer {
    id?: any;
    fecha: string;
    estado: "presente" | "ausente" | "justificado" | "tardanza";
    justificado?: boolean;
    estudiante: number;
    asignatura: number;
}

export interface CalificacionSerializer {
    id?: any;
    nota: number;
    fecha_registro?: string;
    estudiante: number;
    asignatura: number;
    periodo: number;
    modificada_por?: number | null;
}

export interface CarreraSerializer {
    id?: any;
    nombre: string;
    codigo: string;
}

export interface CustomTokenObtainPairSerializer {

}

export interface EntregaSerializer {
    id?: any;
    archivo: File;
    fecha_entrega?: string;
    estado?: "pendiente" | "revisada" | "calificada";
    calificacion?: number | null;
    comentario_profesor?: string;
    tarea: number;
    estudiante: number;
}

export interface EstudianteSerializer {
    id?: any;
    matricula: string;
    nombre: string;
    apellidos: string;
    email: string;
    ano_ingreso: number;
    grupo: string;
    activo?: boolean;
    user: number;
    carrera?: number | null;
}

export interface ObservacionSerializer {
    id?: any;
    fecha?: string;
    tipo: string;
    comentario: string;
    estudiante: number;
    docente?: number | null;
}

export interface PeriodoAcademicoSerializer {
    id?: any;
    nombre: string;
    fecha_inicio: string;
    fecha_fin: string;
    activo?: boolean;
}

export interface TareaSerializer {
    id?: any;
    titulo: string;
    descripcion: string;
    fecha_limite: string;
    puntaje_maximo?: number;
    archivo_adjunto?: File | null;
    fecha_creacion?: string;
    asignatura: number;
    creada_por?: number;
}

export interface UserSerializer {
    id?: any;
    username: string;
    email?: string;
    role?: "admin" | "teacher" | "student";
}

