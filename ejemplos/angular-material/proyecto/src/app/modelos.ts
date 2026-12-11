export interface ParametrosHsi {
  title?: string;
  componentName: string;
  url: string;
  params?: Record<string, unknown>;
  definitionParams?: Record<string, unknown>;
}

export interface Especialidad {
  id: number;
  nombre: string;
}

export interface Resumen {
  motivo: string;
  especialidad: string;
  fecha: Date | null;
}
