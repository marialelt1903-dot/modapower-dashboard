
import { BaseDatosGrupos, TarifaServicio, ServiceStatus, SolicitudPuestaMarcha, ReclamoGarantia, Cotizacion } from './types';

export const COLORS = {
  primary: '#e21b22', // Modasa Red
  secondary: '#333333',
  background: '#f9fafb',
  success: '#10b981',
  warning: '#f59e0b',
  info: '#3b82f6'
};

export const MOCK_GROUPS: BaseDatosGrupos[] = [
  { serie: 'X936561', orden_compra_interna: 'OC-1001', modelo_grupo: 'MODA-500KVA', nombre_cliente_inicial: 'CONSTRUCTORA ABC', fecha_venta: '2023-10-15' },
  { serie: 'X938451', orden_compra_interna: 'OC-1002', modelo_grupo: 'MODA-250KVA', nombre_cliente_inicial: 'MINERA SUR', fecha_venta: '2023-11-20' },
  { serie: 'X938051', orden_compra_interna: 'OC-1003', modelo_grupo: 'MODA-100KVA', nombre_cliente_inicial: 'HOSPITAL CENTRAL', fecha_venta: '2023-12-05' },
  { serie: 'X936401', orden_compra_interna: 'OC-1004', modelo_grupo: 'MODA-150KVA', nombre_cliente_inicial: 'TEXTIL PERU', fecha_venta: '2024-01-10' }
];

export const MOCK_TARIFFS: TarifaServicio[] = [
  { id: '1', lugar: 'Lima Metropolitana', precio_base: 250.00 },
  { id: '2', lugar: 'Callao', precio_base: 280.00 },
  { id: '3', lugar: 'Pozuzo', precio_base: 650.00 },
  { id: '4', lugar: 'Arequipa - Mina', precio_base: 1200.00 },
  { id: '5', lugar: 'Cusco - Provincia', precio_base: 850.00 }
];

export const MOCK_COMMISSIONING: SolicitudPuestaMarcha[] = [
  { id: 'PM-1', grupo_serie: 'X936561', nombre_contacto: 'Laura Camello', celular: '951727777', correo: 'lcamello@abc.com', estado: ServiceStatus.ATENDIDO, informe_tecnico: 'report_pm_x936561.pdf', created_at: '2024-01-03' },
  { id: 'PM-2', grupo_serie: 'X938451', nombre_contacto: 'Guillermo Morales', celular: '987654321', correo: 'gmorales@minera.com', estado: ServiceStatus.RECIBIDO, created_at: '2024-01-03' }
];

export const MOCK_WARRANTIES: ReclamoGarantia[] = [
  { id: 'RG-1', grupo_serie: 'X938051', nombre_contacto: 'Matias Solorzano', celular: '944332211', correo: 'msolorzano@hosp.com', detalle_problema: 'Falla en encendido automatico', estado: ServiceStatus.ATENDIDO, procede_garantia: true, informe_tecnico: 'rep_gar_x938051.pdf', tipo_problema: 'ELECTRICO' },
  { id: 'RG-2', grupo_serie: 'X936401', nombre_contacto: 'Miriam Bedon', celular: '911223344', correo: 'mbedon@textil.com', detalle_problema: 'Ruido excesivo en motor', estado: ServiceStatus.ATENDIDO, procede_garantia: false, tipo_problema: 'MECANICO' }
];

export const MOCK_QUOTES: Cotizacion[] = [
  { id: 'Q-1', ruc: '20417926632', razon_social: 'MODASA', codigo_cliente: 'C-001', nombre_contacto: 'Juan Perez', celular: '999888777', correo: 'jperez@modasa.com.pe', tarifa_id: '3', igv: 117.00, total: 767.00, fecha_emision: '2024-01-03' }
];
