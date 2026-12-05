import { Type } from '@angular/core';
import { AlumnoService, CrudService, CursoService, NotaService, RolService, UsuarioService } from '../../core/services';
import { RolNombre } from '../../models/models';

export interface Field {
  key: string;
  label: string;
  type:
    | 'text'
    | 'number'
    | 'email'
    | 'password'
    | 'date'
    | 'textarea'
    | 'select'
    | 'checkbox';

  required?: boolean;
  hideInTable?: boolean;
  hideInForm?: boolean;

  placeholder?: string;
  help?: string;

  min?: number;
  max?: number;
  step?: number;

  options?: {
    service: Type<CrudService<any>>;
    value: string;
    labels: string[];
  };
}

export interface CrudConfig {
  title: string; service: Type<CrudService<any>>; writeRoles: RolNombre[]; fields: Field[];
}

export const USUARIO_CFG: CrudConfig = {
  title: 'Usuarios',
  service: UsuarioService,
  writeRoles: ['admin'],

  fields: [
    {
      key: 'dni',
      label: 'DNI',
      type: 'text',
      required: true,
      placeholder: 'Ej. 12345678',
      help: 'Ingrese el DNI del usuario.'
    },

    {
      key: 'nombre',
      label: 'Nombre',
      type: 'text',
      required: true,
      placeholder: 'Ej. Ana'
    },

    {
      key: 'apellido',
      label: 'Apellido',
      type: 'text',
      required: true,
      placeholder: 'Ej. Pérez'
    },

    {
      key: 'email',
      label: 'Correo electrónico',
      type: 'email',
      required: true,
      placeholder: 'usuario@instituto.edu.pe'
    },

    {
      key: 'password_hash',
      label: 'Contraseña',
      type: 'password',
      hideInTable: true,
      placeholder: 'Ingrese una contraseña'
    },

    {
      key: 'id_rol',
      label: 'Rol',
      type: 'select',
      required: true,
      options: {
        service: RolService,
        value: 'id_rol',
        labels: ['nombre_rol']
      }
    },

    {
      key: 'estado',
      label: 'Estado',
      type: 'checkbox'
    },

    {
      key: 'fecha_creacion',
      label: 'Creado',
      type: 'date',
      hideInForm: true
    }
  ]
};

export const ROL_CFG: CrudConfig = {
  title: 'Roles',
  service: RolService,
  writeRoles: ['admin'],

  fields: [
    {
      key: 'nombre_rol',
      label: 'Nombre del rol',
      type: 'text',
      required: true,
      placeholder: 'Ej. Profesor'
    },

    {
      key: 'descripcion',
      label: 'Descripción',
      type: 'textarea',
      placeholder: 'Describe las funciones de este rol...'
    }
  ]
};

export const ALUMNO_CFG: CrudConfig = {
  title: 'Alumnos',
  service: AlumnoService,
  writeRoles: ['admin'],

  fields: [
    {
      key: 'usuario_dni',
      label: 'DNI del usuario',
      type: 'text',
      required: true,
      placeholder: 'Ej. 70000004'
    },

    {
      key: 'usuario_nombre',
      label: 'Nombre',
      type: 'text',
      required: true,
      placeholder: 'Ej. María'
    },

    {
      key: 'usuario_apellido',
      label: 'Apellido',
      type: 'text',
      required: true,
      placeholder: 'Ej. Pérez'
    },

    {
      key: 'usuario_email',
      label: 'Correo electrónico',
      type: 'email',
      required: true,
      placeholder: 'Ej. maria@idat.edu.pe'
    },

    {
      key: 'usuario_password',
      label: 'Contraseña',
      type: 'password',
      required: true,
      placeholder: 'Ingrese una contraseña'
    },

    {
      key: 'dni_apoderado',
      label: 'DNI del apoderado',
      type: 'text',
      required: true,
      placeholder: 'Ej. 45678912'
    },

    {
      key: 'telefono',
      label: 'Teléfono',
      type: 'text',
      placeholder: 'Ej. 987654321'
    },

    {
      key: 'fecha_nacimiento',
      label: 'Fecha de nacimiento',
      type: 'date'
    },

    {
      key: 'nombre_completo',
      label: 'Usuario',
      type: 'text',
      hideInForm: true
    }
  ]
};

export const CURSO_CFG: CrudConfig = {
  title: 'Cursos',
  service: CursoService,
  writeRoles: ['admin'],

  fields: [
    {
      key: 'id_seccion',
      label: 'Sección',
      type: 'number',
      required: true,
      placeholder: 'Ej. 1'
    },

    {
      key: 'nombre',
      label: 'Nombre del curso',
      type: 'text',
      required: true,
      placeholder: 'Ej. Desarrollo de Interfaces 3'
    },

    {
      key: 'descripcion',
      label: 'Descripción',
      type: 'textarea',
      placeholder: 'Descripción del curso...'
    },

    {
      key: 'estado',
      label: 'Estado',
      type: 'checkbox'
    },

    {
      key: 'fecha_creacion',
      label: 'Creado',
      type: 'date',
      hideInForm: true
    }
  ]
};

export const NOTA_CFG: CrudConfig = {
  title: 'Notas por curso',
  service: NotaService,
  writeRoles: ['admin', 'profesor'],

  fields: [
    {
      key: 'id_curso',
      label: 'Curso',
      type: 'select',
      required: true,
      options: {
        service: CursoService,
        value: 'id_curso',
        labels: ['nombre']
      }
    },

    {
      key: 'id_alumno',
      label: 'Alumno',
      type: 'select',
      required: true,
      options: {
        service: AlumnoService,
        value: 'id_alumno',
        labels: ['nombre_completo']
      }
    },

    {
      key: 'nombre_evaluacion',
      label: 'Evaluación',
      type: 'text',
      required: true,
      placeholder: 'Ej. Examen parcial'
    },

    {
      key: 'calificacion',
      label: 'Calificación',
      type: 'number',
      required: true,
      min: 0,
      max: 20,
      step: 0.01,
      placeholder: '0 - 20',
      help: 'Ingrese una calificación entre 0 y 20.'
    },

    {
      key: 'ponderacion',
      label: 'Ponderación',
      type: 'number',
      required: true,
      min: 0,
      max: 100,
      step: 0.01,
      placeholder: '0 - 100',
      help: 'Porcentaje que representa esta evaluación.'
    },

    {
      key: 'fecha_registro',
      label: 'Registrada',
      type: 'date',
      hideInForm: true
    }
  ]
};
