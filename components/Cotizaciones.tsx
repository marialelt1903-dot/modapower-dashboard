import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import * as XLSX from 'xlsx';
import { 
  Calculator, Building2, Download, History, 
  FileSpreadsheet, Plus, Printer, X
} from 'lucide-react';

const Cotizaciones: React.FC = () => {
  const [destinos, setDestinos] = useState<any[]>([]);
  const [historial, setHistorial] = useState<any[]>([]);
  const [view, setView] = useState<'nueva' | 'historial'>('nueva');
  const [loading, setLoading] = useState(false);
  const [cotizacionActiva, setCotizacionActiva] = useState<any>(null);
  
  const [form, setForm] = useState({
    ruc: '', razonSocial: '', contacto: '', celular: '', 
    correo: '', modeloGE: '', destino: '', precioBase: 0
  });

  useEffect(() => {
    fetchDestinos();
    fetchHistorial();
  }, []);

  const fetchDestinos = async () => {
    const { data } = await supabase.from('destinos').select('*').order('destino');
    if (data) setDestinos(data);
  };

  const fetchHistorial = async () => {
    const { data } = await supabase.from('historial_cotizaciones').select('*').order('fecha', { ascending: false });
    if (data) setHistorial(data);
  };

  const handleDestinoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const d = destinos.find(dest => dest.destino === e.target.value);
    setForm({ ...form, destino: e.target.value, precioBase: d ? d.precio : 0 });
  };

  const total = form.precioBase * 1.18;

  const registrarCotizacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ruc || !form.destino || !form.modeloGE) return alert("Complete los datos obligatorios.");
    
    setLoading(true);
    try {
      const nuevaCot = {
        ruc: form.ruc, razon_social: form.razonSocial, contacto: form.contacto,
        celular: form.celular, correo: form.correo, modelo_ge: form.modeloGE,
        destino: form.destino, total_usd: total, fecha: new Date().toISOString()
      };

      const { data, error } = await supabase.from('historial_cotizaciones').insert([nuevaCot]).select();
      if (error) throw error;

      setCotizacionActiva(data[0]);
      fetchHistorial();
      setTimeout(() => window.print(), 500);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const verCotizacionAntigua = (cot: any) => {
    setCotizacionActiva(cot);
    setTimeout(() => window.print(), 500);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* BLOQUE DE ESTILO PARA OCULTAR EL MENÚ AL IMPRIMIR */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Oculta absolutamente todo el sistema */
          body * { visibility: hidden; }
          /* Solo muestra el área de la cotización */
          #area-impresion, #area-impresion * { visibility: visible; }
          #area-impresion {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0;
            margin: 0;
          }
          /* Quita encabezados/pies de página del navegador */
          @page { size: auto; margin: 15mm; }
        }
      `}} />

      {/* --- VISTA FORMAL DE COTIZACIÓN (SOLO VISIBLE AL IMPRIMIR) --- */}
      <div className="hidden print:block bg-white text-black font-sans" id="area-impresion">
        <div className="flex justify-between items-center border-b-4 border-red-600 pb-4 mb-8">
          <div>
            <h1 className="text-4xl font-black text-red-600 italic tracking-tighter">MODASA</h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500">Modapower - Puesta en Marcha</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-black uppercase italic">Cotización de Servicio</h2>
            <p className="text-xs font-bold text-gray-400">ID: {cotizacionActiva?.id.split('-')[0].toUpperCase()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="space-y-1">
            <h4 className="text-[10px] font-black text-red-600 uppercase border-b border-red-100 mb-2">Información del Cliente</h4>
            <p className="text-sm font-black uppercase">{cotizacionActiva?.razon_social}</p>
            <p className="text-xs text-gray-600">RUC: {cotizacionActiva?.ruc}</p>
            <p className="text-xs text-gray-600">Contacto: {cotizacionActiva?.contacto}</p>
            <p className="text-xs text-gray-600">Email: {cotizacionActiva?.correo}</p>
          </div>
          <div className="space-y-1 text-right">
            <h4 className="text-[10px] font-black text-red-600 uppercase border-b border-red-100 mb-2">Detalles del Equipo</h4>
            <p className="text-sm font-black uppercase">Modelo: {cotizacionActiva?.modelo_ge}</p>
            <p className="text-xs text-gray-600">Lugar: {cotizacionActiva?.destino}</p>
            <p className="text-xs text-gray-600">Fecha: {cotizacionActiva && new Date(cotizacionActiva.fecha).toLocaleDateString()}</p>
          </div>
        </div>

        <table className="w-full mb-8">
          <thead className="bg-gray-900 text-white">
            <tr className="text-[10px] uppercase tracking-widest">
              <th className="p-3 text-left">Descripción</th>
              <th className="p-3 text-right">Monto (USD)</th>
            </tr>
          </thead>
          <tbody className="border-b-2 border-gray-100">
            <tr>
              <td className="p-5 text-sm leading-relaxed">
                Servicio técnico especializado para la <strong>Puesta en Marcha</strong> del Grupo Electrógeno 
                modelo <strong>{cotizacionActiva?.modelo_ge}</strong>. 
                El servicio incluye pruebas de carga, configuración de panel y verificación de parámetros en la localidad de {cotizacionActiva?.destino}.
              </td>
              <td className="p-5 text-right font-black text-lg align-top">
                $ {parseFloat(cotizacionActiva?.total_usd || 0).toFixed(2)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-10">
          <div className="text-[9px] text-gray-400 space-y-2 uppercase font-bold">
            <p>• Validez de la oferta: 15 días calendario.</p>
            <p>• Cuentas BCP USD: 191-XXXXXXXX | BBVA USD: 0011-XXXXXXXX</p>
            <p>• El monto incluye IGV (18%).</p>
          </div>
          <div className="flex flex-col items-center justify-end pt-10">
            <div className="border-t border-black w-48 text-center pt-2">
              <p className="text-[10px] font-black uppercase italic tracking-tighter">Modasa Perú S.A.</p>
            </div>
          </div>
        </div>
      </div>

      {/* --- INTERFAZ DE SISTEMA (OCULTA AL IMPRIMIR) --- */}
      <div className="no-print space-y-6">
        <div className="flex gap-4">
          <button onClick={() => setView('nueva')} className={`px-8 py-4 rounded-2xl font-black ${view === 'nueva' ? 'bg-red-600 text-white' : 'bg-white text-gray-400 border'}`}>NUEVA COTIZACIÓN</button>
          <button onClick={() => setView('historial')} className={`px-8 py-4 rounded-2xl font-black ${view === 'historial' ? 'bg-red-600 text-white' : 'bg-white text-gray-400 border'}`}>HISTORIAL</button>
        </div>

        {view === 'nueva' ? (
          <form onSubmit={registrarCotizacion} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-xl space-y-6">
              <h2 className="text-xl font-black italic uppercase">Generar Oferta Formal</h2>
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="RUC" value={form.ruc} onChange={e => setForm({...form, ruc: e.target.value})} className="p-4 bg-gray-50 border rounded-2xl font-bold outline-none"/>
                <input required placeholder="RAZÓN SOCIAL" value={form.razonSocial} onChange={e => setForm({...form, razonSocial: e.target.value})} className="p-4 bg-gray-50 border rounded-2xl font-bold outline-none"/>
                <input required placeholder="MODELO GE (MANUAL)" value={form.modeloGE} onChange={e => setForm({...form, modeloGE: e.target.value})} className="p-4 bg-red-50 border-red-200 border text-red-900 rounded-2xl font-black col-span-2"/>
                <input required placeholder="CONTACTO" value={form.contacto} onChange={e => setForm({...form, contacto: e.target.value})} className="p-4 bg-gray-50 border rounded-xl font-bold"/>
                <input required placeholder="CELULAR" value={form.celular} onChange={e => setForm({...form, celular: e.target.value})} className="p-4 bg-gray-50 border rounded-xl font-bold"/>
                <input required type="email" placeholder="CORREO" value={form.correo} onChange={e => setForm({...form, correo: e.target.value})} className="p-4 bg-gray-50 border rounded-xl font-bold col-span-2"/>
              </div>
              <select required onChange={handleDestinoChange} className="w-full p-5 bg-gray-900 text-white rounded-2xl font-black">
                <option value="">-- SELECCIONAR DESTINO --</option>
                {destinos.map((d, i) => <option key={i} value={d.destino}>{d.destino.toUpperCase()}</option>)}
              </select>
            </div>

            <div className="bg-white p-10 rounded-[3rem] shadow-2xl border-t-8 border-red-600 text-center h-fit">
              <p className="text-4xl font-black text-gray-900">$ {total.toFixed(2)}</p>
              <button type="submit" disabled={loading} className="w-full mt-10 py-5 bg-red-600 text-white rounded-2xl font-black uppercase">
                {loading ? 'REGISTRANDO...' : 'GUARDAR Y DESCARGAR'}
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-900 text-white text-[10px] font-black uppercase">
                <tr><th className="p-6">Fecha</th><th className="p-6">Cliente</th><th className="p-6">Modelo GE</th><th className="p-6 text-center">Acción</th></tr>
              </thead>
              <tbody className="divide-y">
                {historial.map((h, i) => (
                  <tr key={i} className="text-sm font-bold text-gray-600 hover:bg-gray-50">
                    <td className="p-6">{new Date(h.fecha).toLocaleDateString()}</td>
                    <td className="p-6 uppercase">{h.razon_social}</td>
                    <td className="p-6 text-red-600">{h.modelo_ge}</td>
                    <td className="p-6 text-center">
                      <button onClick={() => verCotizacionAntigua(h)} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white">
                        <Printer size={18}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cotizaciones;