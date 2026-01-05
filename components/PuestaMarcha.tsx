import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { 
  ClipboardList, Search, Plus, FileText, CheckCircle2, 
  Clock, AlertCircle, Loader2, User, Phone, Mail, FileUp, X, UploadCloud
} from 'lucide-react';

const PuestaMarcha: React.FC = () => {
  const [registros, setRegistros] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Formulario de Preregistro
  const [serie, setSerie] = useState('');
  const [cliente, setCliente] = useState('');
  const [modelo, setModelo] = useState('');
  const [contacto, setContacto] = useState({ nombre: '', celular: '', correo: '' });

  // Estado para subir archivo al actualizar a ATENDIDO
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchRegistros();
  }, []);

  const fetchRegistros = async () => {
    const { data } = await supabase
      .from('solicitudes')
      .select('*')
      .order('fecha_registro', { ascending: false });
    if (data) setRegistros(data);
  };

  const buscarSerie = async () => {
    if (!serie) return;
    const { data } = await supabase.from('cliente').select('*').eq('serie', serie.trim().toUpperCase()).single();
    if (data) {
      setCliente(data.nombre_cliente);
      setModelo(data.modelo_equipo);
    } else {
      alert("Serie no encontrada.");
    }
  };

  // Función para cambiar estado desde la tabla
  const manejarCambioEstado = async (id: string, nuevoEstado: string, tieneInforme: boolean) => {
    if (nuevoEstado === 'ATENDIDO' && !tieneInforme) {
      setUploadingId(id); // Abrir ventana de subida de archivo
      return;
    }

    const { error } = await supabase.from('solicitudes').update({ estado: nuevoEstado }).eq('id', id);
    if (!error) fetchRegistros();
  };

  // Función para subir informe y pasar a ATENDIDO
  const subirInformeYFinalizar = async (id: string, file: File) => {
    setLoading(true);
    try {
      // Aquí simulamos la subida. En producción usarías supabase.storage
      const urlSimulada = `informes/inf_${id}_${Date.now()}.pdf`;
      
      const { error } = await supabase
        .from('solicitudes')
        .update({ 
          estado: 'ATENDIDO',
          informe_url: urlSimulada 
        })
        .eq('id', id);

      if (error) throw error;
      alert("✅ Informe subido y estado actualizado a ATENDIDO");
      setUploadingId(null);
      fetchRegistros();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePreregistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('solicitudes').insert([{
        serie_equipo: serie.toUpperCase(),
        nombre_contacto: contacto.nombre,
        celular_contacto: contacto.celular,
        correo_contacto: contacto.correo,
        estado: 'RECIBIDO' // Siempre recibido al inicio
      }]);

      if (error) throw error;
      setShowModal(false);
      resetForm();
      fetchRegistros();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSerie(''); setCliente(''); setModelo('');
    setContacto({ nombre: '', celular: '', correo: '' });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3 uppercase italic tracking-tighter">
            <ClipboardList className="text-red-600" size={32} /> Resumen de Registros
          </h1>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 shadow-2xl">
          <Plus size={20} /> NUEVO PREREGISTRO
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/50 text-gray-400 uppercase text-[10px] tracking-widest font-black border-b border-gray-100">
              <th className="p-6">Fecha</th>
              <th className="p-6">Serie</th>
              <th className="p-6">Contacto / Correo</th>
              <th className="p-6">Cambiar Estado</th>
              <th className="p-6 text-center">Informe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {registros.map((reg) => (
              <tr key={reg.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-6 text-sm font-bold text-gray-400">{new Date(reg.fecha_registro).toLocaleDateString()}</td>
                <td className="p-6 font-black text-gray-900">{reg.serie_equipo}</td>
                <td className="p-6 text-sm">
                  <p className="font-bold text-gray-800">{reg.nombre_contacto}</p>
                  <p className="text-gray-400 text-xs">{reg.correo_contacto}</p>
                </td>
                <td className="p-6">
                  <select 
                    value={reg.estado}
                    onChange={(e) => manejarCambioEstado(reg.id, e.target.value, !!reg.informe_url)}
                    className={`text-[10px] font-black uppercase py-2 px-3 rounded-xl border-none outline-none cursor-pointer ${
                      reg.estado === 'ATENDIDO' ? 'bg-green-100 text-green-700' : 
                      reg.estado === 'EN PROCESO' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    <option value="RECIBIDO">🟡 RECIBIDO</option>
                    <option value="EN PROCESO">🔵 EN PROCESO</option>
                    <option value="ATENDIDO">🟢 ATENDIDO</option>
                  </select>
                </td>
                <td className="p-6 text-center">
                  {reg.informe_url ? (
                    <button className="text-red-600 bg-red-50 p-3 rounded-xl"><FileText size={20}/></button>
                  ) : (
                    <span className="text-gray-200"><FileText size={20}/></span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL PREREGISTRO (SIN SELECTOR DE ESTADO) */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-8 bg-gray-900 text-white flex justify-between items-center italic font-black uppercase">
              <h3>Ventana de Preregistro</h3>
              <button onClick={() => setShowModal(false)}><X/></button>
            </div>
            <form onSubmit={handlePreregistro} className="p-10 space-y-6">
              <div className="flex gap-2">
                <input required placeholder="SERIE..." value={serie} onChange={(e) => setSerie(e.target.value)} className="flex-1 p-4 bg-gray-50 border-2 rounded-2xl font-black uppercase outline-none focus:border-red-500"/>
                <button type="button" onClick={buscarSerie} className="bg-red-600 text-white px-8 rounded-2xl"><Search/></button>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm font-bold">
                <div className="bg-gray-50 p-4 rounded-xl">Cliente: {cliente || '---'}</div>
                <div className="bg-gray-50 p-4 rounded-xl">Modelo: {modelo || '---'}</div>
              </div>
              <input required placeholder="Nombre de contacto" value={contacto.nombre} onChange={e => setContacto({...contacto, nombre: e.target.value})} className="w-full p-4 bg-gray-50 border rounded-xl font-bold"/>
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="Celular" value={contacto.celular} onChange={e => setContacto({...contacto, celular: e.target.value})} className="p-4 bg-gray-50 border rounded-xl font-bold"/>
                <input required type="email" placeholder="Correo electrónico" value={contacto.correo} onChange={e => setContacto({...contacto, correo: e.target.value})} className="p-4 bg-gray-50 border rounded-xl font-bold"/>
              </div>
              <div className="bg-amber-50 p-4 rounded-xl text-amber-700 text-xs font-black uppercase text-center">
                Estado Inicial: RECIBIDO
              </div>
              <button type="submit" disabled={loading || !cliente} className="w-full py-5 bg-red-600 text-white rounded-2xl font-black uppercase">
                {loading ? 'GUARDANDO...' : 'CONFIRMAR PREREGISTRO'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA SUBIR INFORME (CUANDO SE PASA A ATENDIDO) */}
      {uploadingId && (
        <div className="fixed inset-0 bg-red-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[60]">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full text-center space-y-6">
            <div className="bg-red-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-red-600">
              <UploadCloud size={40} />
            </div>
            <h3 className="text-xl font-black uppercase italic">Subir Informe de Trabajo</h3>
            <p className="text-gray-500 text-sm font-bold">Para cambiar a estado ATENDIDO es obligatorio adjuntar el informe en PDF.</p>
            <input 
              type="file" accept=".pdf" 
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) subirInformeYFinalizar(uploadingId, file);
              }}
              className="w-full text-xs text-gray-400 file:mr-4 file:py-3 file:px-4 file:rounded-xl file:bg-gray-900 file:text-white file:border-0 font-bold cursor-pointer"
            />
            <button onClick={() => setUploadingId(null)} className="text-gray-400 font-black uppercase text-xs hover:text-red-600">Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PuestaMarcha;