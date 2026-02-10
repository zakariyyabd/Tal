import React, { useState, useEffect, useRef } from 'react';
import { Settings, Truck, Users, Share2, Plus, Trash2, ArrowRight, ArrowLeft, Copy, CheckCircle, FileText, UserCog, UserCheck, Download, Upload, Save, X, Code } from 'lucide-react';
import { Entity, AppData, ScheduleEntry, EntityType } from './types';
import { downloadProjectZip } from './sourceCode';

// --- Constants & Initial Data ---
const INITIAL_DATA: AppData = {
  customers: [],
  drivers: [],
  conveyors: [],
  workers: [],
};

const STORAGE_KEY = 'logistics_app_data_v1';

// --- Helper Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', icon: Icon, disabled }: any) => {
  const baseStyle = "flex items-center justify-center px-4 py-3 rounded-xl font-bold transition-all duration-200 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200",
    secondary: "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100",
    success: "bg-green-600 text-white hover:bg-green-700 shadow-green-200",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className}`}
    >
      {Icon && <Icon size={20} className="mr-2" />}
      {children}
    </button>
  );
};

const InputWithDatalist = ({ 
  label, 
  value, 
  onChange, 
  listId, 
  options, 
  placeholder,
  icon: Icon
}: { 
  label: string, 
  value: string, 
  onChange: (val: string) => void, 
  listId: string, 
  options: Entity[],
  placeholder?: string,
  icon?: any
}) => {
  return (
    <div className="mb-3">
      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
        {Icon && <Icon size={16} className="mr-2 text-gray-500" />}
        {label}
      </label>
      <input
        list={listId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
        placeholder={placeholder || "Saisir ou choisir dans la liste"}
      />
      <datalist id={listId}>
        {options.map((opt) => (
          <option key={opt.id} value={opt.name} />
        ))}
      </datalist>
    </div>
  );
};

// --- Main Views ---

// 1. Home View
const HomeView = ({ onNavigate, onOpenBackup }: { onNavigate: (view: string) => void, onOpenBackup: () => void }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-4 space-y-6 animate-fade-in pb-20 relative">
      <div className="text-center mb-8 pt-10">
        <div className="bg-blue-100 p-4 rounded-full inline-block mb-4">
          <Truck size={48} className="text-blue-600" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-800 uppercase leading-tight">AFFECTATION DEPOT<br/>SME AGADIR</h1>
        <p className="text-gray-500 mt-2 text-sm">Gestion des plannings et logistique</p>
      </div>

      <div className="w-full max-w-md space-y-4">
        <button
          onClick={() => onNavigate('schedule')}
          className="w-full flex items-center justify-between p-6 bg-white border-2 border-blue-600 rounded-2xl shadow-lg hover:bg-blue-50 transition-all group"
        >
          <div className="flex items-center text-left">
            <div className="bg-blue-100 p-3 rounded-lg mr-4">
              <FileText size={32} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Créer le Planning</h3>
              <p className="text-xs text-gray-500">Générer et partager la liste</p>
            </div>
          </div>
          <ArrowRight className="text-blue-400 group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          onClick={() => onNavigate('data')}
          className="w-full flex items-center justify-between p-6 bg-white border border-gray-200 rounded-2xl shadow-md hover:shadow-lg transition-all group"
        >
           <div className="flex items-center text-left">
            <div className="bg-purple-100 p-3 rounded-lg mr-4">
              <Settings size={32} className="text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Gestion des Données</h3>
              <p className="text-xs text-gray-500">Clients, Chauffeurs, Ouvriers...</p>
            </div>
          </div>
          <ArrowRight className="text-gray-400 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="mt-8 w-full max-w-md">
        <button
          onClick={onOpenBackup}
          className="w-full py-4 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center border-t border-gray-200 mt-4"
        >
          <Save size={16} className="mr-2" />
          Sauvegarde & Restauration (JSON)
        </button>
      </div>
    </div>
  );
};

// 2. Data Management View
const DataManagerView = ({ data, setData, onBack }: { data: AppData, setData: (d: AppData) => void, onBack: () => void }) => {
  const [activeTab, setActiveTab] = useState<EntityType>('customer');
  const [newItemName, setNewItemName] = useState('');

  const tabs = [
    { id: 'customer', label: 'Clients', icon: UserCheck, key: 'customers' },
    { id: 'driver', label: 'Chauffeurs', icon: Truck, key: 'drivers' },
    { id: 'conveyor', label: 'Convoyeurs', icon: UserCog, key: 'conveyors' },
    { id: 'worker', label: 'Ouvriers', icon: Users, key: 'workers' },
  ];

  const handleAdd = () => {
    if (!newItemName.trim()) return;
    const listKey = tabs.find(t => t.id === activeTab)?.key as keyof AppData;
    
    const newItem: Entity = {
      id: Date.now().toString(),
      name: newItemName.trim()
    };

    setData({
      ...data,
      [listKey]: [...data[listKey], newItem]
    });
    setNewItemName('');
  };

  const handleDelete = (id: string) => {
    const listKey = tabs.find(t => t.id === activeTab)?.key as keyof AppData;
    setData({
      ...data,
      [listKey]: data[listKey].filter(item => item.id !== id)
    });
  };

  const activeKey = tabs.find(t => t.id === activeTab)?.key as keyof AppData;
  const currentList = data[activeKey];
  const activeLabel = tabs.find(t => t.id === activeTab)?.label;

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <div className="sticky top-0 bg-[#f3f4f6] z-10 pt-4 pb-2 px-4 mb-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-200 rounded-full">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-lg font-bold">Gestion : {activeLabel}</h2>
          <div className="w-8"></div>
        </div>
        
        <div className="flex overflow-x-auto space-x-2 pb-2 hide-scrollbar">
          {tabs.map((tab) => {
             const Icon = tab.icon;
             const isActive = activeTab === tab.id;
             return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as EntityType)}
                className={`flex items-center whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-white text-gray-600 border border-gray-200'
                }`}
              >
                <Icon size={16} className="mr-2" />
                {tab.label}
              </button>
             );
          })}
        </div>
      </div>

      <div className="px-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder={`Ajouter ${activeLabel?.toLowerCase().slice(0, -1) || 'élément'}...`}
              className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button 
              onClick={handleAdd}
              disabled={!newItemName.trim()}
              className="bg-green-600 text-white p-3 rounded-xl disabled:opacity-50 hover:bg-green-700 transition-colors"
            >
              <Plus size={24} />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {currentList.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p>Aucune donnée disponible.</p>
            </div>
          ) : (
            currentList.map((item) => (
              <div key={item.id} className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 animate-slide-up">
                <span className="font-medium text-gray-800">{item.name}</span>
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="text-red-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// 3. Schedule Builder View
const ScheduleBuilderView = ({ data, onBack }: { data: AppData, onBack: () => void }) => {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [showCopyToast, setShowCopyToast] = useState(false);

  const addEntry = () => {
    const newEntry: ScheduleEntry = {
      id: Date.now().toString(),
      customer: '',
      driver: '',
      conveyor: '',
      workers: '',
      notes: ''
    };
    setEntries([...entries, newEntry]);
  };

  const updateEntry = (id: string, field: keyof ScheduleEntry, value: string) => {
    setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const removeEntry = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  const generateText = () => {
    const header = `📅 *DATE:* ${date}`;
    const separator = `\n------------------\n`;
    
    const body = entries.map((entry, idx) => {
      const parts = [];
      parts.push(`*Mission #${idx + 1}*`);
      if (entry.customer) parts.push(`🛑 CLIENT: *${entry.customer}*`);
      if (entry.driver) parts.push(`🚛 CHAUFFEUR: ${entry.driver}`);
      if (entry.conveyor) parts.push(`📦 CONVOYEUR: ${entry.conveyor}`);
      if (entry.workers) parts.push(`👷 OUVRIERS: ${entry.workers}`);
      if (entry.notes) parts.push(`📝 NOTE: ${entry.notes}`);
      
      return parts.join('\n');
    }).join(separator);

    return `*AFFECTATION DEPOT SME AGADIR*\n\n${header}\n\n${body}`;
  };

  const handleCopy = () => {
    const text = generateText();
    navigator.clipboard.writeText(text).then(() => {
      setShowCopyToast(true);
      setTimeout(() => setShowCopyToast(false), 2000);
    });
  };

  const handleShare = () => {
    const text = generateText();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-3xl mx-auto pb-40">
       <div className="sticky top-0 bg-[#f3f4f6] z-20 pt-4 pb-2 px-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <button onClick={onBack} className="p-2 hover:bg-gray-200 rounded-full">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-lg font-bold">Planning du jour</h2>
          <div className="w-8"></div>
        </div>
      </div>

      <div className="px-4 space-y-6 mt-4">
        {/* Date Selector */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" 
          />
        </div>

        {/* Entries */}
        {entries.map((entry, index) => (
          <div key={entry.id} className="bg-white p-5 rounded-2xl shadow-md border-l-4 border-blue-500 animate-fade-in relative">
            <div className="flex justify-between items-center mb-4">
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-md">Mission #{index + 1}</span>
              <button onClick={() => removeEntry(entry.id)} className="text-red-400 hover:text-red-600">
                <Trash2 size={18} />
              </button>
            </div>

            <InputWithDatalist 
              label="Client" 
              icon={UserCheck}
              value={entry.customer} 
              onChange={(val) => updateEntry(entry.id, 'customer', val)} 
              listId={`customers-${entry.id}`} 
              options={data.customers} 
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputWithDatalist 
                label="Chauffeur" 
                icon={Truck}
                value={entry.driver} 
                onChange={(val) => updateEntry(entry.id, 'driver', val)} 
                listId={`drivers-${entry.id}`} 
                options={data.drivers} 
              />
              <InputWithDatalist 
                label="Convoyeur" 
                icon={UserCog}
                value={entry.conveyor} 
                onChange={(val) => updateEntry(entry.id, 'conveyor', val)} 
                listId={`conveyors-${entry.id}`} 
                options={data.conveyors} 
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <Users size={16} className="mr-2 text-gray-500" />
                Ouvriers accompagnants
              </label>
              <textarea
                value={entry.workers}
                onChange={(e) => updateEntry(entry.id, 'workers', e.target.value)}
                rows={2}
                placeholder="Noms des ouvriers..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
              {/* Suggestion helper for workers */}
              {data.workers.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {data.workers.map(w => (
                    <button 
                      key={w.id}
                      onClick={() => {
                        const current = entry.workers ? entry.workers + ', ' : '';
                        if (!entry.workers.includes(w.name)) {
                           updateEntry(entry.id, 'workers', current + w.name);
                        }
                      }}
                      className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded-full transition-colors"
                    >
                      + {w.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-1">
              <input
                type="text"
                value={entry.notes}
                onChange={(e) => updateEntry(entry.id, 'notes', e.target.value)}
                placeholder="Note supplémentaire (optionnel)..."
                className="w-full p-2 text-sm border-b border-gray-200 focus:border-blue-500 outline-none bg-transparent"
              />
            </div>
          </div>
        ))}

        <Button onClick={addEntry} variant="outline" className="w-full border-dashed py-4 text-gray-600" icon={Plus}>
          Ajouter une mission
        </Button>

      </div>

      {/* Floating Action Bar */}
      {entries.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-30">
          <div className="max-w-3xl mx-auto flex gap-3">
            <Button onClick={handleCopy} variant="secondary" className="flex-1" icon={Copy}>
              Copier
            </Button>
            <Button onClick={handleShare} variant="success" className="flex-1" icon={Share2}>
              WhatsApp
            </Button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showCopyToast && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/80 text-white px-6 py-3 rounded-full flex items-center shadow-xl z-50 animate-fade-in">
          <CheckCircle className="mr-2 text-green-400" />
          <span>Texte copié !</span>
        </div>
      )}
    </div>
  );
};

// 4. Backup View (Import/Export)
const BackupModal = ({ data, setData, onClose }: { data: AppData, setData: (d: AppData) => void, onClose: () => void }) => {
  const [jsonInput, setJsonInput] = useState('');
  const [status, setStatus] = useState<{msg: string, type: 'error' | 'success'} | null>(null);

  const handleExport = () => {
    const jsonString = JSON.stringify(data, null, 2);
    setJsonInput(jsonString);
    navigator.clipboard.writeText(jsonString);
    setStatus({ msg: 'Données copiées dans le presse-papier !', type: 'success' });
  };

  const handleImport = () => {
    try {
      if (!jsonInput.trim()) return;
      const parsed = JSON.parse(jsonInput);
      // Basic validation
      if (Array.isArray(parsed.customers) && Array.isArray(parsed.drivers)) {
        setData(parsed);
        setStatus({ msg: 'Données importées avec succès !', type: 'success' });
        setTimeout(onClose, 1500);
      } else {
        throw new Error("Format invalide");
      }
    } catch (e) {
      setStatus({ msg: 'Erreur: Format JSON invalide.', type: 'error' });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-lg text-gray-800">Sauvegarde & Restauration</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto space-y-4">
          <p className="text-sm text-gray-600">
            Copiez le texte ci-dessous pour sauvegarder vos données ailleurs, ou collez des données existantes pour les restaurer.
          </p>
          
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full h-64 p-3 font-mono text-xs border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
            placeholder='{"customers": [], "drivers": [] ...}'
          />

          {status && (
            <div className={`p-3 rounded-lg text-sm ${status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {status.msg}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Button onClick={handleExport} variant="secondary" icon={Download}>
              Exporter (Copier)
            </Button>
            <Button onClick={handleImport} variant="primary" icon={Upload}>
              Importer (Valider)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- App Component ---

const App = () => {
  const [view, setView] = useState('home');
  const [data, setData] = useState<AppData>(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [showBackup, setShowBackup] = useState(false);

  // Load Data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse data", e);
      }
    }
    setLoading(false);
  }, []);

  // Save Data
  useEffect(() => {
    if (!loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, loading]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-gray-900 font-sans pb-10 relative">
      <button 
        onClick={downloadProjectZip} 
        title="Télécharger le code source"
        className="absolute top-4 right-4 z-50 bg-white p-2 rounded-full shadow-md text-gray-600 hover:text-blue-600 hover:scale-110 transition-all"
      >
        <Code size={24} />
      </button>

      {view === 'home' && (
        <HomeView 
          onNavigate={setView} 
          onOpenBackup={() => setShowBackup(true)} 
        />
      )}
      {view === 'data' && <DataManagerView data={data} setData={setData} onBack={() => setView('home')} />}
      {view === 'schedule' && <ScheduleBuilderView data={data} onBack={() => setView('home')} />}
      
      {showBackup && (
        <BackupModal 
          data={data} 
          setData={setData} 
          onClose={() => setShowBackup(false)} 
        />
      )}
    </div>
  );
};

export default App;