import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import * as XLSX from 'xlsx';
import { 
  Plus, ShieldCheck, Search, X, Loader2, Download, 
  FileText, Upload, CheckCircle, Clock, AlertCircle, FileSpreadsheet
} from 'lucide-react';

const Garantias: React.FC = () => {
  const [historial, setHistorial] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showAtendidoModal, setShowAtendidoModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registroActivo, setRegistroActivo] = useState<any>(null);
  
  // Solicitud Inicial
  const [serieBusqueda, setSerieBusqueda] = useState('');
  const [clienteData, setClienteData] = useState({ nombre: '', modelo: '' });
  const [contacto, setContacto] = useState({ nombre: '', celular: '', correo: '' });
  const [comentarios, setComentarios] = useState('');

  // Cierre de Atención
  const [procedencia, setProcedencia] = useState<'SI' | 'NO'>('SI');
  const [archivoPDF, setArchivoPDF] = useState<File | null>(null);
  const [notaCierre, setNotaCierre] = useState('');

  useEffect(() => { fetchHistorial(); }, []);

  const fetchHistorial = async () => {
    const { data } = await supabase.from('garantias').select('*').order('fecha', { ascending: false });
    if (data) setHistorial(data);
  };

  const ejecutarBusqueda = async () => {
    if (!serieBusqueda) return;
    setLoading(true);
    const { data } = await supabase.from('cliente').select('nombre_cliente, modelo_equipo')
      .eq('serie', serieBusqueda.trim().toUpperCase()).single();

    if (data) {
      setClienteData({ nombre: data.nombre_cliente, modelo: data.modelo_equipo });
    } else {
      alert("SERIE NO ENCONTRADA EN ADMINISTRACIÓN");
      setClienteData({ nombre: '', modelo: '' });
    }
    setLoading(false);
  };

  const registrarSolicitud = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('garantias').insert([{ 
      ruc: serieBusqueda.toUpperCase(), razon_social: clienteData.nombre, contacto: contacto.nombre,
      celular: contacto.celular, correo: contacto.correo, modelo_ge: clienteData.modelo,
      estado_proceso: 'RECIBIDO', comentarios, fecha: new Date().toISOString()
    }]);
    if (!error) { setShowModal(false); fetchHistorial(); resetForm(); }
    setLoading(false);
  };

  const cambiarEstadoProceso = async (id: string, nuevoEstado: string) => {
    if (nuevoEstado === 'ATENDIDO') {
      const reg = historial.find(h => h.id === id);
      setRegistroActivo(reg);
      setShowAtendidoModal(true);
    } else {
      await supabase.from('garantias').update({ estado_proceso: nuevoEstado }).eq('id', id);
      fetchHistorial();
    }
  };

  const finalizarGarantia = async () => {
    if (!archivoPDF) return alert("Debe adjuntar el informe PDF.");
    setLoading(true);
    try {
      const fileName = `informe_${Date.now()}.pdf`;
      const { error: upError } = await supabase.storage.from('informes_garantias').upload(fileName, archivoPDF);
      if (upError) throw upError;

      const { data: { publicUrl } } = supabase.storage.from('informes_garantias').getPublicUrl(fileName);

      await supabase.from('garantias').update({ 
        estado_proceso: 'ATENDIDO', procedencia_final: procedencia,
        informe_url: publicUrl, nota_cierre: notaCierre
      }).eq('id', registroActivo.id);

      setShowAtendidoModal(false);
      setArchivoPDF(null); setNotaCierre('');
      fetchHistorial();
      alert("✅ Caso Atendido Correctamente");
    } catch (err: any) { alert(err.message); }
    setLoading(false);
  };

  const exportarExcel = () => {
    const dataExport = historial.map(h => ({
      Fecha: new Date(h.fecha).toLocaleDateString(),
      Serie: h.ruc,
      Cliente: h.razon_social,
      Estado: h.estado_proceso,
      Procede: h.procedencia_final || 'PENDIENTE',
      Notas: h.nota_cierre || h.comentarios,
      Link_Informe: h.informe_url || 'N/A'
    }));
    const ws = XLSX.utils.json_to_sheet(dataExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Garantias");
    XLSX.writeFile(wb, "Reporte_General_Garantias.xlsx");
  };

  const resetForm = () => {
    setSerieBusqueda(''); setClienteData({ nombre: '', modelo: '' });
    setContacto({ nombre: '', celular: '', correo: '' }); setComentarios('');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* CABECERA */}
      <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
        <h1 className="text-2xl font-black italic flex items-center gap-3 uppercase tracking-tighter text-gray-800">
          <ShieldCheck className="text-red-600" size={32} /> Gestión de Garantías
        </h1>
        <div className="flex gap-3">
          <button onClick={exportarExcel} className="bg-green-700 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 text-xs shadow-lg shadow-green-100 transition-transform active:scale-95">
            <FileSpreadsheet size={18}/> EXCEL GENERAL
          </button>
          <button onClick={() => setShowModal(true)} className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black text-xs hover:bg-black shadow-xl transition-transform active:scale-95">
            <Plus size={18}/> NUEVA SOLICITUD
          </button>
        </div>
      </div>

      {/* TABLA DE REGISTROS */}
      <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-900 text-white text-[10px] uppercase font-black tracking-widest">
            <tr>
              <th className="p-6">Fecha / Registro</th>
              <th className="p-6">Serie / Cliente</th>
              <th className="p-6">Estatus de Proceso</th>
              <th className="p-6">Dictamen / Notas</th>
              <th className="p-6 text-center">Informe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {historial.map((h, i) => (
              <tr key={i} className="text-sm font-bold text-gray-600 hover:bg-gray-50/50">
                <td className="p-6 text-gray-400 font-medium">{new Date(h.fecha).toLocaleDateString()}</td>
                <td className="p-6">
                  <p className="text-gray-900 font-black tracking-tight">{h.ruc}</p>
                  <p className="text-[10px] text-gray-400 uppercase">{h.razon_social}</p>
                </td>
                <td className="p-6">
                  <select 
                    value={h.estado_proceso} 
                    onChange={(e) => cambiarEstadoProceso(h.id, e.target.value)}
                    className={`p-2 rounded-lg font-black text-[10px] border outline-none ${
                      h.estado_proceso === 'RECIBIDO' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                      h.estado_proceso === 'EN PROCESO' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                      'bg-green-50 text-green-600 border-green-200'
                    }`}
                  >
                    <option value="RECIBIDO">📥 RECIBIDO</option>
                    <option value="EN PROCESO">⚙️ EN PROCESO</option>
                    <option value="ATENDIDO">✅ ATENDIDO</option>
                  </select>
                </td>
                <td className="p-6">
                  {h.estado_proceso === 'ATENDIDO' ? (
                    <div>
                      <span className={`text-[10px] font-black px-2 py-1 rounded ${h.procedencia_final === 'SI' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        PROCEDE: {h.procedencia_final}
                      </span>
                      <p className="text-[10px] text-gray-400 mt-2 font-normal italic leading-tight truncate max-w-[200px]">{h.nota_cierre || "Sin notas"}</p>
                    </div>
                  ) : <span className="text-gray-300 italic text-xs">Pendiente de cierre</span>}
                </td>
                <td className="p-6 text-center">
                  {h.informe_url ? (
                    <a href={h.informe_url} target="_blank" rel="noreferrer" className="p-2 bg-red-50 text-red-600 rounded-lg inline-block hover:bg-red-600 hover:text-white transition-all shadow-sm">
                      <FileText size={20}/>
                    </a>
                  ) : <span className="text-gray-200">---</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL NUEVA SOLICITUD */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[3rem] w-full max-w-xl p-10 space-y-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-xl font-black uppercase italic tracking-tighter text-gray-800">Registrar Solicitud Técnica</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-full"><X/></button>
            </div>
            <div className="flex gap-2">
              <input placeholder="INGRESAR SERIE..." value={serieBusqueda} onChange={e => setSerieBusqueda(e.target.value)} className="flex-1 p-5 bg-gray-50 border-2 rounded-2xl font-black uppercase outline-none focus:border-red-600 shadow-inner"/>
              <button onClick={ejecutarBusqueda} className="bg-gray-900 text-white px-8 rounded-2xl font-black hover:bg-black transition-all">
                {loading ? <Loader2 className="animate-spin"/> : <Search size={20}/>}
              </button>
            </div>
            {clienteData.nombre && (
              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 text-[10px] font-black text-blue-800 uppercase animate-in slide-in-from-top-2">
                EQUIPO: {clienteData.modelo} | CLIENTE: {clienteData.nombre}
              </div>
            )}
            <form onSubmit={registrarSolicitud} className="space-y-4">
              <input required placeholder="Nombre de Contacto" value={contacto.nombre} onChange={e => setContacto({...contacto, nombre: e.target.value})} className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-sm outline-none"/>
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Celular" value={contacto.celular} onChange={e => setContacto({...contacto, celular: e.target.value})} className="p-4 bg-gray-50 border rounded-xl font-bold text-sm outline-none"/>
                <input required placeholder="Correo" type="email" value={contacto.correo} onChange={e => setContacto({...contacto, correo: e.target.value})} className="p-4 bg-gray-50 border rounded-xl font-bold text-sm outline-none"/>
              </div>
              <textarea placeholder="Descripción del problema..." value={comentarios} onChange={e => setComentarios(e.target.value)} className="w-full p-4 bg-gray-50 border rounded-xl font-bold text-sm h-28 outline-none"></textarea>
              <button type="submit" disabled={!clienteData.nombre || loading} className="w-full py-5 bg-red-600 text-white rounded-3xl font-black uppercase shadow-2xl shadow-red-200 hover:bg-red-700 transition-all disabled:opacity-50">
                {loading ? 'REGISTRANDO...' : 'REGISTRAR SOLICITUD'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CIERRE (ATENDIDO) */}
      {showAtendidoModal && (
        <div className="fixed inset-0 bg-red-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 space-y-6 shadow-3xl animate-in zoom-in-95 border-t-8 border-green-500">
            <h3 className="text-xl font-black uppercase italic text-center text-gray-800">Cerrar y Atender Garantía</h3>
            <div className="space-y-5">
              <div className="text-center">
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-3">Dictamen Final: ¿Procede?</label>
                <div className="flex gap-2">
                  <button onClick={() => setProcedencia('SI')} className={`flex-1 py-4 rounded-2xl font-black transition-all ${procedencia === 'SI' ? 'bg-green-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}>SÍ</button>
                  <button onClick={() => setProcedencia('NO')} className={`flex-1 py-4 rounded-2xl font-black transition-all ${procedencia === 'NO' ? 'bg-red-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}>NO</button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase">Informe Técnico (PDF)</label>
                <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-gray-300 border-dashed rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                  <Upload className="text-gray-400 mb-2" size={24}/>
                  <p className="text-[10px] text-gray-500 font-bold px-4 text-center">{archivoPDF ? archivoPDF.name : "Seleccionar archivo PDF de su equipo"}</p>
                  <input type="file" accept=".pdf" className="hidden" onChange={(e) => setArchivoPDF(e.target.files?.[0] || null)} />
                </label>
              </div>
              <textarea placeholder="Nota final / Comentarios de cierre..." value={notaCierre} onChange={e => setNotaCierre(e.target.value)} className="w-full p-4 bg-gray-50 border rounded-2xl font-bold h-24 text-sm outline-none focus:border-green-500"></textarea>
              <div className="flex gap-2 pt-2">
                <button onClick={() => {setShowAtendidoModal(false); fetchHistorial();}} className="flex-1 p-4 bg-gray-100 rounded-2xl font-black text-xs uppercase text-gray-400">Cancelar</button>
                <button onClick={finalizarGarantia} disabled={loading || !archivoPDF} className="flex-[2] p-4 bg-gray-900 text-white rounded-2xl font-black uppercase text-xs shadow-xl flex items-center justify-center gap-2 hover:bg-black transition-all">
                  {loading ? <Loader2 className="animate-spin"/> : "FINALIZAR ATENCIÓN"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Garantias;