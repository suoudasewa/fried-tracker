// src/App.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

/* ====== 定数 / ヘルパ ====== */
const STORAGE_KEY = "fried-tracker-entries"; // すべての記録を保存
const WAIST_KEY   = "waist-latest";          // 直近ウエストのキャッシュ（表⽰に使う）

// YYYY-MM-DD
const today = () => new Date().toISOString().slice(0, 10);

// 今週（月曜〜日曜）の範囲
const thisWeekRange = () => {
  const now = new Date();
  const day = (now.getDay() || 7) - 1;      // 月=0 ... 日=6
  const monday = new Date(now);
  monday.setDate(now.getDate() - day);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const ymd = (d) => d.toISOString().slice(0, 10);
  return { from: ymd(monday), to: ymd(sunday) };
};

/* ====== 本体 ====== */
export default function App() {
  /* --- 状態の初期化（localStorageから復元） --- */
  const [entries, setEntries] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // ウエスト入力欄
  const [waistInput, setWaistInput] = useState("");

  // 日付編集
  const [editingId, setEditingId] = useState(null);
  const [editingDate, setEditingDate] = useState("");

  // 変更のたび保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  // 直近ウエスト（表示用キャッシュ）
  useEffect(() => {
    const latest = [...entries]
      .filter((e) => typeof e.waist === "number")
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    if (latest) localStorage.setItem(WAIST_KEY, String(latest.waist));
  }, [entries]);

  /* --- 追加：揚げ物あり・なし --- */
  const addEntry = (hadFried) => {
    const id = Math.random().toString(36).slice(2, 9);
    const w = waistInput.trim();
    const waistNum =
      w === "" ? undefined : Number.isFinite(Number(w)) ? Number(w) : undefined;

    const newItem = {
      id,
      date: today(),
      hadFried,       // true/false
      waist: waistNum,
    };
    setEntries((prev) => [newItem, ...prev].sort((a, b) => (a.date > b.date ? -1 : 1)));
    setWaistInput("");
  };

  /* --- 追加：ウエストだけ記録 --- */
  const addWaistOnly = () => {
    const v = waistInput.trim();
    if (v === "" || !Number.isFinite(Number(v))) {
      alert("ウエストの数値を入力してください");
      return;
    }
    const id = Math.random().toString(36).slice(2, 9);
    const newItem = {
      id,
      date: today(),
      hadFried: null,          // ← 揚げ物情報なし（集計対象外）
      waist: Number(v),
    };
    setEntries((prev) => [newItem, ...prev].sort((a, b) => (a.date > b.date ? -1 : 1)));
    setWaistInput("");
  };

  /* --- 編集／削除 --- */
  const startEdit = (id) => {
    const t = entries.find((e) => e.id === id);
    if (t) {
      setEditingId(id);
      setEditingDate(t.date);
    }
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditingDate("");
  };
  const saveEditDate = () => {
    if (!editingId || !editingDate) return;
    setEntries((prev) =>
      prev
        .map((e) => (e.id === editingId ? { ...e, date: editingDate } : e))
        .sort((a, b) => (a.date > b.date ? -1 : 1))
    );
    cancelEdit();
  };
  const deleteEntry = (id) => {
    if (!confirm("この記録を削除しますか？")) return;
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  /* --- 週の集計（揚げ物回数） --- */
  const { from, to } = thisWeekRange();
  const friedCountThisWeek = useMemo(
    () =>
      entries.filter(
        (e) =>
          e.hadFried === true &&
          e.date >= from &&
          e.date <= to
      ).length,
    [entries, from, to]
  );

  /* --- ウエストの折れ線グラフ用データ（最近8～12件） --- */
  const waistSeries = useMemo(() => {
    const points = entries
      .filter((e) => typeof e.waist === "number")
      .map((e) => ({ date: e.date, waist: e.waist }))
      .sort((a, b) => (a.date > b.date ? 1 : -1)); // 古い→新しい
    return points.slice(-12); // 最近12件
  }, [entries]);

  const latestWaist =
    waistSeries.length > 0 ? waistSeries[waistSeries.length - 1].waist : null;

  /* --- 見た目（超かんたんCSS） --- */
  const h1 = { fontSize: 36, margin: "28px 0 16px" };
  const btn = {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #ddd",
    background: "#f7f7f7",
    cursor: "pointer",
    marginRight: 10,
  };
  const btnPrimary = { ...btn, background: "#3b82f6", color: "#fff", borderColor: "#3b82f6" };
  const btnGhost = { ...btn, background: "#fff" };
  const input = {
    border: "1px solid #e2e8f0",
    padding: "8px 10px",
    borderRadius: 8,
    marginLeft: 6,
    width: 110,
  };
  const card = {
    border: "1px solid #e9eef3",
    borderRadius: 14,
    padding: 16,
    margin: "12px 0",
    background: "#fff",
  };
  const cardWarn = {
    ...card,
    border: "1px solid #ffb4b4",
    background: "#fff4f4",
  };

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: 16 }}>
      <h1 style={h1}>揚げ物トラッカー</h1>

      {/* 直近ウエスト */}
      <div style={{ color: "#666", marginBottom: 12 }}>
        {latestWaist != null ? (
          <>
            直近のウエスト：<b>{latestWaist}</b> cm
          </>
        ) : (
          <>ウエスト未入力</>
        )}
      </div>

      {/* 入力行 */}
      <div style={{ marginBottom: 14 }}>
        <button onClick={() => addEntry(true)} style={btnPrimary}>
          揚げ物ありで記録
        </button>
        <button onClick={() => addEntry(false)} style={btnGhost}>
          揚げ物なしで記録
        </button>
        <button onClick={addWaistOnly} style={btnGhost}>
          ウエストだけ記録
        </button>
        <label style={{ marginLeft: 12, color: "#444" }}>
          本日のウエスト(cm)
          <input
            type="number"
            step="0.1"
            placeholder="例: 82.5"
            value={waistInput}
            onChange={(e) => setWaistInput(e.target.value)}
            style={input}
          />
        </label>
      </div>

      {/* 週次カード */}
      <div style={friedCountThisWeek >= 2 ? cardWarn : card}>
        <div style={{ fontSize: 14, color: "#666", marginBottom: 6 }}>
          今週（{from}〜{to}）
        </div>
        <div style={{ fontSize: 18 }}>
          揚げ物回数：<b>{friedCountThisWeek}</b> 回
          {friedCountThisWeek >= 2 && (
            <span style={{ color: "#e11d48", marginLeft: 8 }}>※ 食べすぎ注意！</span>
          )}
        </div>
      </div>

      {/* ウエスト推移グラフ */}
      <div style={card}>
        <div style={{ fontSize: 16, marginBottom: 8 }}>ウエスト推移（最近）</div>
        {waistSeries.length >= 2 ? (
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={waistSeries} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke="#f0f3f6" />
                <XAxis dataKey="date" />
                <YAxis domain={["dataMin - 2", "dataMax + 2"]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="waist"
                  stroke="#16a34a"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ color: "#888" }}>ウエストの記録が少ないためグラフはまだ表示できません</div>
        )}
      </div>

      {/* 一覧 */}
      <div style={{ marginTop: 16 }}>
        {entries.length === 0 && <div style={{ color: "#888" }}>まだ記録がありません</div>}

        {entries.map((e) => (
          <div key={e.id} style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{e.date}</div>
                <div style={{ color: "#777", fontSize: 13 }}>
                  {e.hadFried === true
                    ? "揚げ物あり"
                    : e.hadFried === false
                    ? "なし"
                    : "ウエストのみ"}
                  {typeof e.waist === "number" ? `・${e.waist}cm` : ""}
                </div>
              </div>

              <div>
                <button onClick={() => startEdit(e.id)} style={btnGhost}>
                  編集
                </button>
                <button onClick={() => deleteEntry(e.id)} style={btnGhost}>
                  削除
                </button>
              </div>
            </div>

            {/* 日付編集行 */}
            {editingId === e.id && (
              <div style={{ marginTop: 10 }}>
                <input
                  type="date"
                  value={editingDate}
                  onChange={(ev) => setEditingDate(ev.target.value)}
                  style={input}
                />
                <button onClick={saveEditDate} style={btnPrimary}>
                  日付保存
                </button>
                <button onClick={cancelEdit} style={btnGhost}>
                  キャンセル
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ヒント */}
      <div style={{ marginTop: 22, color: "#666", fontSize: 13 }}>
        <ul style={{ lineHeight: 1.9, paddingLeft: 18, margin: 0 }}>
          <li>記録時にウエスト(cm)も入力できます（空欄でもOK）。最新の値を上のカードに表示します。</li>
          <li>「ウエストだけ記録」で、その日のウエストだけを保存できます。</li>
          <li>今週の揚げ物回数が 2 回以上になるとカードが赤くなって注意表示に変わります。</li>
          <li>日付の修正は各行の「編集」→「日付保存」から行えます。</li>
        </ul>
      </div>
    </div>
  );
}
