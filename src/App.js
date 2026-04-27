import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Search,
  User,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Settings2,
  MoveRight,
  MoveLeft,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

/* ---------------- MOCK DATA ---------------- */

const allModules = [
  {
    id: "M1",
    name: "BSS Employee Module",
    children: [
      { id: "M1-1", name: "Employee" },
      { id: "M1-2", name: "Allowance Entry" },
      { id: "M1-3", name: "Appraisers Setup" },
      { id: "M1-4", name: "Confirmation" },
      { id: "M1-5", name: "Contract Renewal" },
    ],
  },
  {
    id: "M2",
    name: "HR Management",
    children: [
      { id: "M2-1", name: "Leave Management" },
      { id: "M2-2", name: "Attendance" },
      { id: "M2-3", name: "Payroll Setup" },
      { id: "M2-4", name: "Tax Configuration" },
    ],
  },
  {
    id: "M3",
    name: "Finance",
    children: [
      { id: "M3-1", name: "Invoices" },
      { id: "M3-2", name: "Payments" },
      { id: "M3-3", name: "Ledger" },
      { id: "M3-4", name: "Budgeting" },
    ],
  },
];

const employeeAccessMap = {
  1001: ["M1", "M2"],
  1002: ["M2", "M3"],
  1003: ["M1", "M3"],
};

/* ---------------- UI STYLES ---------------- */

const card = "border border-slate-200 bg-white rounded-xl shadow-sm";
const inputWrap =
  "flex items-center gap-2 border border-slate-200 bg-white rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-100";
const input = "w-full text-sm outline-none placeholder:text-slate-400";

const primaryBtn =
  "bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 font-medium shadow-sm transition text-sm";

const iconBtn =
  "w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 shadow-sm transition";

export default function App() {
  const [empId, setEmpId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [modules, setModules] = useState([]);
  const [search, setSearch] = useState("");

  const [expanded, setExpanded] = useState({});
  const [leftChecked, setLeftChecked] = useState({});
  const [rightData, setRightData] = useState({});
  const [rightChecked, setRightChecked] = useState({});

  const toggleExpand = (id) =>
    setExpanded((p) => ({ ...p, [id]: !p[id] }));

  /* ---------------- LEFT SELECT ALL ---------------- */
  const selectAllLeft = () => {
    let updated = {};
    modules.forEach((m) => {
      updated[m.id] = true;
      m.children.forEach((c) => (updated[c.id] = true));
    });
    setLeftChecked(updated);
  };

  const clearAllLeft = () => setLeftChecked({});

  /* ---------------- RIGHT SELECT ALL ---------------- */
  const selectAllRight = () => {
    let updated = {};
    Object.values(rightData).forEach((mod) => {
      Object.keys(mod.children).forEach((cid) => {
        updated[cid] = true;
      });
    });
    setRightChecked(updated);
  };

  const clearAllRight = () => setRightChecked({});

  const loadModules = () => {
    if (!empId) return;

    const allowed = employeeAccessMap[empId] || [];

    const filtered = allModules
      .filter((m) => allowed.includes(m.id))
      .map((m) => {
        if (!moduleId) return m;

        const q = moduleId.toLowerCase();
        const parentMatch = m.id.toLowerCase().includes(q);
        const matchedChildren = m.children.filter((c) =>
          c.id.toLowerCase().includes(q)
        );

        if (parentMatch) return m;
        if (matchedChildren.length)
          return { ...m, children: matchedChildren };

        return null;
      })
      .filter(Boolean);

    setModules(filtered);
    setLeftChecked({});
    setRightData({});
  };

  const handleParent = (module) => {
    const checked = !!leftChecked[module.id];
    let updated = { ...leftChecked };

    if (checked) {
      delete updated[module.id];
      module.children.forEach((c) => delete updated[c.id]);
    } else {
      updated[module.id] = true;
      module.children.forEach((c) => (updated[c.id] = true));
    }

    setLeftChecked(updated);
  };

  const handleChild = (child, parent) => {
    let updated = {
      ...leftChecked,
      [child.id]: !leftChecked[child.id],
    };

    const allSelected = parent.children.every((c) => updated[c.id]);
    if (allSelected) updated[parent.id] = true;
    else delete updated[parent.id];

    setLeftChecked(updated);
  };

  const moveRight = () => {
    let newRight = { ...rightData };

    modules.forEach((m) => {
      const selected = m.children.filter((c) => leftChecked[c.id]);
      if (!selected.length) return;

      newRight[m.id] = {
        name: m.name,
        children: {
          ...(newRight[m.id]?.children || {}),
        },
      };

      selected.forEach((c) => {
        newRight[m.id].children[c.id] = {
          name: c.name,
          read: false,
          write: false,
          delete: false,
        };
      });
    });

    setRightData(newRight);
    setLeftChecked({});
  };

  const moveLeft = () => {
    let updated = { ...rightData };

    Object.keys(rightChecked).forEach((cid) => {
      Object.keys(updated).forEach((pid) => {
        delete updated[pid].children[cid];
        if (Object.keys(updated[pid].children).length === 0)
          delete updated[pid];
      });
    });

    setRightData(updated);
    setRightChecked({});
  };

  const togglePerm = (pid, cid, type) => {
    setRightData((prev) => ({
      ...prev,
      [pid]: {
        ...prev[pid],
        children: {
          ...prev[pid].children,
          [cid]: {
            ...prev[pid].children[cid],
            [type]: !prev[pid].children[cid][type],
          },
        },
      },
    }));
  };

  const isAllRightSelected =
  Object.keys(rightData).length > 0 &&
  Object.values(rightData).every((mod) =>
    Object.keys(mod.children).every((cid) => rightChecked[cid])
  );

const handleSelectAllRight = () => {
  if (isAllRightSelected) {
    setRightChecked({});
  } else {
    let updated = {};
    Object.values(rightData).forEach((mod) => {
      Object.keys(mod.children).forEach((cid) => {
        updated[cid] = true;
      });
    });
    setRightChecked(updated);
  }
};

const isAllLeftSelected =
  modules.length > 0 &&
  modules.every(
    (m) =>
      leftChecked[m.id] &&
      m.children.every((c) => leftChecked[c.id])
  );

const handleSelectAllLeft = () => {
  if (isAllLeftSelected) {
    setLeftChecked({});
  } else {
    let updated = {};
    modules.forEach((m) => {
      updated[m.id] = true;
      m.children.forEach((c) => {
        updated[c.id] = true;
      });
    });
    setLeftChecked(updated);
  }
};

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className={`max-w-7xl mx-auto p-6 ${card}`}>

        {/* HEADER */}
       <div className="flex items-center justify-between mb-6">

          {/* LEFT SIDE */}
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-blue-600" size={22} />
            <h1 className="text-xl font-semibold text-slate-700">
              User Access & Function Management
            </h1>
          </div>

          {/* RIGHT SIDE */}
          <div className={`${inputWrap} w-[260px]`}>
            <Search size={16} className="text-slate-500" />
            <input
              placeholder="Search modules..."
              onChange={(e) => setSearch(e.target.value)}
              className={input}
            />
          </div>

        </div>

        {/* TOP BAR */}
      <div className="grid grid-cols-12 gap-4 mb-6">

  {/* 5 COL */}
  <div className={`col-span-12 md:col-span-5 ${inputWrap}`}>
    <User size={16} className="text-slate-500" />
    <input
      placeholder="Employee ID"
      value={empId}
      onChange={(e) => setEmpId(e.target.value)}
      className={input}
    />
  </div>

  {/* 5 COL */}
  <div className={`col-span-12 md:col-span-5 ${inputWrap}`}>
    <Layers size={16} className="text-slate-500" />
    <input
      placeholder="Module ID"
      value={moduleId}
      onChange={(e) => setModuleId(e.target.value)}
      className={input}
    />
  </div>

  {/* 2 COL */}
  <div className="col-span-12 md:col-span-2">
    <button
      onClick={loadModules}
      className="w-full h-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white transition text-sm font-semibold shadow-sm"
    >
      <CheckCircle2 size={18} />
      Load
    </button>
  </div>

</div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-12 gap-4">

          {/* LEFT */}
          <div className={`col-span-5 p-4 h-[450px] overflow-auto ${card}`}>

            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                <Layers size={16} /> Available Modules
              </h2>

            <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isAllLeftSelected}
                  onChange={handleSelectAllLeft}
                  className="w-4 h-4 accent-blue-600"
                />

                <span className="text-xs font-medium text-slate-600">
                  Select All
                </span>
              </div>
            </div>

            {modules.map((m) => (
              <div key={m.id} className="mb-2">

                <div className="flex items-center gap-2">
                  <button onClick={() => toggleExpand(m.id)}>
                    {expanded[m.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </button>

                  <input
                    type="checkbox"
                    checked={!!leftChecked[m.id]}
                    onChange={() => handleParent(m)}
                    className="w-4 h-4 accent-blue-600"
                  />

                  <span className="text-blue-600 font-medium text-sm">
                    {m.name}
                  </span>
                </div>

                {expanded[m.id] && (
                  <div className="ml-6 mt-2 space-y-1">
                    {m.children
                      .filter((c) =>
                        c.name.toLowerCase().includes(search.toLowerCase())
                      )
                      .map((c) => (
                        <div key={c.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={!!leftChecked[c.id]}
                            onChange={() => handleChild(c, m)}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-sm text-slate-600">
                            {c.name}
                          </span>
                        </div>
                      ))}
                  </div>
                )}

              </div>
            ))}
          </div>

          {/* CENTER */}
          <div className="col-span-2 flex flex-col items-center justify-center gap-4">

            <button onClick={moveRight} className={`${iconBtn} text-blue-600`}>
              <ChevronsRight size={18} />
            </button>

            <button onClick={moveLeft} className={iconBtn}>
              <ChevronsLeft size={18} />
            </button>

          </div>

          {/* RIGHT */}
          <div className={`col-span-5 p-4 h-[450px] overflow-auto ${card}`}>

            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                <Settings2 size={16} /> Selected Access
              </h2>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isAllRightSelected}
                  onChange={handleSelectAllRight}
                  className="w-4 h-4 accent-green-600"
                />

                <span className="text-xs font-medium text-slate-600">
                  Select All
                </span>
              </div>
            </div>

            {Object.entries(rightData).map(([pid, mod]) => (
              <div key={pid} className="mb-3">

                <p className="text-green-600 font-medium text-sm">
                  {mod.name}
                </p>

                <div className="ml-4 mt-2 space-y-2">

                  {Object.entries(mod.children).map(([cid, child]) => (
                    <div key={cid} className="bg-slate-50 p-2 rounded-lg border border-slate-200">

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={!!rightChecked[cid]}
                          onChange={() =>
                            setRightChecked((p) => ({
                              ...p,
                              [cid]: !p[cid],
                            }))
                          }
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">{child.name}</span>
                      </div>

                      <div className="flex gap-4 mt-2 text-xs text-slate-600">

                        {["read", "write", "delete"].map((t) => (
                          <label key={t} className="flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={child[t]}
                              onChange={() => togglePerm(pid, cid, t)}
                              className="accent-blue-600"
                            />
                            {t}
                          </label>
                        ))}

                      </div>

                    </div>
                  ))}

                </div>

              </div>
            ))}

          </div>
        </div>

       {/* FOOTER ACTION BAR */}
<div className="mt-6 flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">

  {/* LEFT SIDE */}
  <div className="flex items-center gap-3">
    <input
      type="checkbox"
      className="w-4 h-4 accent-blue-600"
    />

    <span className="text-sm font-medium text-slate-600">
      Assignment User Function
    </span>
  </div>

  {/* RIGHT SIDE */}
  <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white transition text-sm font-medium shadow-sm">
    <CheckCircle2 size={18} />
    Update Access
  </button>

</div>

      </div>
    </div>
  );
}