import { useState } from "react";

export default function App() {
  const [entries, setEntries] = useState([]);

  const addEntry = (hadFried) => {
    const newEntry = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      hadFried,
    };
    setEntries([newEntry, ...entries]);
  };

  const deleteEntry = (id) => {
    setEntries(entries.filter((e) => e.id !== id));
  };

  return (
    <div style={{ fontFamily: "sans-serif", padding: 20 }}>
      <h1>🥓 揚げ物トラッカー</h1>
      <p>ウエスト対策のため、揚げ物を食べた日を記録しましょう。</p>

      <div style={{ margin: "16px 0" }}>
        <button
          onClick={() => addEntry(true)}
          style={{ marginRight: 10, padding: "8px 16px" }}
        >
          揚げ物ありで記録
        </button>
        <button
          onClick={() => addEntry(false)}
          style={{ padding: "8px 16px" }}
        >
          揚げ物なしで記録
        </button>
      </div>

      {entries.length === 0 && (
        <p style={{ color: "#666" }}>まだ記録がありません</p>
      )}

      <ul style={{ padding: 0, listStyle: "none" }}>
        {entries.map((e) => (
          <li
            key={e.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "4px 0",
              borderBottom: "1px solid #eee",
            }}
          >
            <span>
              {e.date} - {e.hadFried ? "揚げ物あり" : "なし"}
            </span>
            <button
              onClick={() => deleteEntry(e.id)}
              style={{ border: "none", background: "transparent", color: "red" }}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <p style={{ marginTop: 16, fontSize: 12, color: "#666" }}>
        目安: まずは <b>週1回以内</b> をキープできるとウエスト対策の効果が出やすいよ。
      </p>
    </div>
  );
}
