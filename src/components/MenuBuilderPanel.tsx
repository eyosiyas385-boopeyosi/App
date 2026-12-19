import React, { useState } from 'react';
import {
  ChevronRight,
  Edit3,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { SimSlot, UssdMenu, UssdOption } from '../types/dialer';

interface MenuBuilderPanelProps {
  ussdMenus: UssdMenu[];
  onTestMenu: (code: string, sim: SimSlot) => void;
  onSaveMenu: (menu: UssdMenu) => void;
  onDeleteMenu: (id: string) => void;
  editingCodePrefill?: string | null;
  onConsumePrefill?: () => void;
}

interface DraftOption {
  key: string;
  label: string;
  response: string;
}

export const MenuBuilderPanel: React.FC<MenuBuilderPanelProps> = ({
  ussdMenus,
  onTestMenu,
  onSaveMenu,
  onDeleteMenu,
  editingCodePrefill,
  onConsumePrefill,
}) => {
  const [editorOpen, setEditorOpen] = useState(Boolean(editingCodePrefill));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState(editingCodePrefill ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<UssdMenu['category']>('Custom');
  const [simScope, setSimScope] = useState<'both' | SimSlot>('both');
  const [message, setMessage] = useState('Welcome to {{carrier}}.\nBalance: {{balance}} {{currency}}');
  const [inputMode, setInputMode] = useState<'none' | 'menu'>('menu');
  const [options, setOptions] = useState<DraftOption[]>([
    { key: '1', label: 'Check balance', response: 'Your balance is {{balance}} {{currency}}.' },
    { key: '2', label: 'Show my number', response: 'Your number on {{sim}} is {{number}}.' },
  ]);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (editingCodePrefill) {
      setEditingId(null);
      setCode(editingCodePrefill);
      setTitle('');
      setCategory('Custom');
      setSimScope('both');
      setMessage('Offline custom menu for ' + editingCodePrefill + '\nBalance: {{balance}} {{currency}}');
      setInputMode('menu');
      setOptions([
        { key: '1', label: 'View info', response: 'Simulated response for {{sim}} ({{date}}).' },
      ]);
      setError(null);
      setEditorOpen(true);
      onConsumePrefill?.();
    }
  }, [editingCodePrefill, onConsumePrefill]);

  const openNew = () => {
    setEditingId(null);
    setCode('*777#');
    setTitle('');
    setCategory('Custom');
    setSimScope('both');
    setMessage('Custom offline menu\nBalance: {{balance}} {{currency}}');
    setInputMode('menu');
    setOptions([
      { key: '1', label: 'Check balance', response: 'Main wallet: {{balance}} {{currency}}' },
      { key: '2', label: 'Data remaining', response: 'Remaining data: {{data}}' },
    ]);
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (menu: UssdMenu) => {
    const root = menu.nodes[menu.rootNodeId];
    setEditingId(menu.id);
    setCode(menu.code);
    setTitle(menu.title);
    setCategory(menu.category);
    setSimScope(menu.simScope);
    setMessage(root?.message ?? '');
    setInputMode(root?.inputMode === 'menu' ? 'menu' : 'none');
    setOptions(
      root?.options?.map((o) => ({
        key: o.key,
        label: o.label,
        response:
          o.response ??
          (o.nextNodeId ? menu.nodes[o.nextNodeId]?.message ?? 'Done.' : 'Done.'),
      })) ?? []
    );
    setError(null);
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim();
    if (!cleanCode) {
      setError('Enter a USSD code such as *777#.');
      return;
    }
    if (!title.trim()) {
      setError('Enter a short title for this menu.');
      return;
    }
    if (!message.trim()) {
      setError('Enter a response message.');
      return;
    }

    const id = editingId ?? `menu-${Date.now()}`;
    const nodes: UssdMenu['nodes'] = {};
    const builtOptions: UssdOption[] = [];

    if (inputMode === 'menu') {
      options
        .filter((o) => o.key.trim() && o.label.trim())
        .forEach((opt, idx) => {
          const childId = `opt-${idx + 1}`;
          nodes[childId] = {
            id: childId,
            message: opt.response.trim() || `${opt.label.trim()} selected.`,
            inputMode: 'none',
          };
          builtOptions.push({
            key: opt.key.trim(),
            label: opt.label.trim(),
            nextNodeId: childId,
          });
        });
    }

    nodes.root = {
      id: 'root',
      message: message.trim(),
      inputMode: inputMode === 'menu' && builtOptions.length > 0 ? 'menu' : 'none',
      options: inputMode === 'menu' && builtOptions.length > 0 ? builtOptions : undefined,
    };

    onSaveMenu({
      id,
      code: cleanCode,
      title: title.trim(),
      category,
      simScope,
      rootNodeId: 'root',
      nodes,
    });
    setEditorOpen(false);
  };

  if (editorOpen) {
    return (
      <form onSubmit={handleSave} className="space-y-4 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            {editingId ? 'Edit USSD Menu' : 'New Custom USSD Menu'}
          </h3>
          <button
            type="button"
            onClick={() => setEditorOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">USSD Code</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="*777#"
              className="w-full h-10 px-3 rounded-xl bg-[#0b0b0d] border border-white/[0.08] font-mono text-sm text-[#00c853] focus:outline-none focus:border-[#00c853]"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Night Data Bundle"
              className="w-full h-10 px-3 rounded-xl bg-[#0b0b0d] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#00c853]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as UssdMenu['category'])}
              className="w-full h-10 px-3 rounded-xl bg-[#0b0b0d] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#00c853]"
            >
              <option value="Custom">Custom</option>
              <option value="Banking">Banking</option>
              <option value="Balance">Balance</option>
              <option value="Data">Data</option>
              <option value="Transfer">Transfer</option>
              <option value="Device">Device</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">SIM Availability</label>
            <select
              value={String(simScope)}
              onChange={(e) => {
                const v = e.target.value;
                setSimScope(v === 'both' ? 'both' : (Number(v) as SimSlot));
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#0b0b0d] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#00c853]"
            >
              <option value="both">Both SIM 1 & SIM 2</option>
              <option value="1">SIM 1 only</option>
              <option value="2">SIM 2 only</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Initial Dialog Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full px-3 py-2.5 rounded-xl bg-[#0b0b0d] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#00c853]"
          />
          <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
            Placeholders: <span className="font-mono text-zinc-400">{'{{carrier}}'}</span>,{' '}
            <span className="font-mono text-zinc-400">{'{{sim}}'}</span>,{' '}
            <span className="font-mono text-zinc-400">{'{{number}}'}</span>,{' '}
            <span className="font-mono text-zinc-400">{'{{balance}}'}</span>,{' '}
            <span className="font-mono text-zinc-400">{'{{data}}'}</span>,{' '}
            <span className="font-mono text-zinc-400">{'{{sms}}'}</span>
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Dialog Mode</span>
            <div className="flex items-center gap-1 p-0.5 bg-[#0b0b0d] rounded-lg border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setInputMode('menu')}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  inputMode === 'menu' ? 'bg-[#222228] text-white' : 'text-zinc-500'
                }`}
              >
                Interactive menu
              </button>
              <button
                type="button"
                onClick={() => setInputMode('none')}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  inputMode === 'none' ? 'bg-[#222228] text-white' : 'text-zinc-500'
                }`}
              >
                Single message
              </button>
            </div>
          </div>

          {inputMode === 'menu' && (
            <div className="space-y-2">
              {options.map((opt, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#0b0b0d] border border-white/[0.06] space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt.key}
                      onChange={(e) => {
                        const next = [...options];
                        next[idx] = { ...opt, key: e.target.value };
                        setOptions(next);
                      }}
                      className="w-12 h-8 px-2 rounded-lg bg-[#16161a] font-mono text-xs text-[#00c853] text-center focus:outline-none"
                      aria-label="Option key"
                    />
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) => {
                        const next = [...options];
                        next[idx] = { ...opt, label: e.target.value };
                        setOptions(next);
                      }}
                      placeholder="Option label"
                      className="flex-1 h-8 px-2.5 rounded-lg bg-[#16161a] text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setOptions(options.filter((_, i) => i !== idx))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-red-400 cursor-pointer"
                      aria-label="Remove option"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={opt.response}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = { ...opt, response: e.target.value };
                      setOptions(next);
                    }}
                    placeholder="Reply message when user picks this option"
                    className="w-full h-8 px-2.5 rounded-lg bg-[#16161a] text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setOptions([
                    ...options,
                    {
                      key: String(options.length + 1),
                      label: '',
                      response: '',
                    },
                  ])
                }
                className="text-xs font-medium text-[#00c853] hover:text-[#00e676] flex items-center gap-1 cursor-pointer pt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add option
              </button>
            </div>
          )}
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={() => setEditorOpen(false)}
            className="h-9 px-4 rounded-xl text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-xl bg-[#00c853] hover:bg-[#00e676] text-black text-xs font-bold cursor-pointer"
          >
            Save Menu
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Offline USSD Menus</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Tap Run to simulate on the dialer, or create your own custom codes.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="h-9 px-3.5 rounded-xl bg-[#00c853] hover:bg-[#00e676] text-black text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          New Menu
        </button>
      </div>

      <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
        {ussdMenus.map((menu) => {
          const rootNode = menu.nodes[menu.rootNodeId];
          const optionCount = rootNode?.options?.length ?? 0;
          const nodeCount = Object.keys(menu.nodes).length;
          return (
            <div
              key={menu.id}
              className="py-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[#00c853] tabular-nums">
                    {menu.code}
                  </span>
                  <span className="text-sm font-medium text-white truncate">
                    {menu.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 mt-1">
                  <span>{menu.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {optionCount > 0 ? `${optionCount} options` : 'Direct response'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{nodeCount} {nodeCount === 1 ? 'screen' : 'screens'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{menu.simScope === 'both' ? 'SIM 1 & 2' : `SIM ${menu.simScope}`}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onTestMenu(menu.code, menu.simScope === 2 ? 2 : 1)}
                  className="h-8 px-3 rounded-lg bg-[#00c853]/15 hover:bg-[#00c853] text-[#00c853] hover:text-black text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  Run
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(menu)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                  aria-label={`Edit ${menu.code}`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteMenu(menu.id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  aria-label={`Delete ${menu.code}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {ussdMenus.length === 0 && (
        <div className="py-10 text-center">
          <p className="text-sm text-zinc-400">No USSD menus saved.</p>
          <button
            type="button"
            onClick={openNew}
            className="mt-2 text-xs font-semibold text-[#00c853] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
          >
            Create your first offline menu
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
