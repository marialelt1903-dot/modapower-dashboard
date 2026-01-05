
export enum ServiceStatus {
  RECIBIDO = 'RECIBIDO',
  EN_PROCESO = 'EN_PROCESO',
  ATENDIDO = 'ATENDIDO'
}

export interface BaseDatosGrupos {
  serie: string; // X + 6 digits
  orden_compra_interna: string;
  modelo_grupo: string;
  nombre_cliente_inicial: string;
  fecha_venta: string;
}

export interface TarifaServicio {
  id: number;
  lugar: string;
  precio_base: number;
}

export interface GrupoElectrogeno {
  id: number;
  serie: string;
  cliente: string;
  modelo: string;
  fecha_venta?: string;
}

export interface SolicitudPuestaMarcha {
  id: number;
  grupo?: number; // ID of the group
  grupo_serie?: string;
  grupo_cliente?: string;
  nombre_contacto: string;
  celular: string;
  correo: string;
  estado: ServiceStatus;
  informe_adjunto?: string; // URL or filename
  fecha_creacion: string;
}

export interface Garantia {
  id: number;
  grupo?: number;
  grupo_serie?: string;
  grupo_cliente?: string;
  grupo_modelo?: string;
  nombre_contacto: string;
  celular: string;
  correo: string;
  observaciones: string;
  procede: 'PENDIENTE' | 'PROCEDE' | 'NO_PROCEDE';
  estado: ServiceStatus;
  informe_adjunto?: string;
  fecha_creacion: string;
}

export interface DashboardStats {
  seriesRegistradas: number;
  serviciosPendientes: number;
  serviciosAtendidos: number;
  garantiasActivas: number;
}
