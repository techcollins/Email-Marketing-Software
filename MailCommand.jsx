import { useState, useRef, useEffect } from "react";

const NAV = ["Dashboard", "Compose", "Recipients", "Design", "Settings"];

const ICONS = {
  Dashboard: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  Compose: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  ),
  Recipients: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Design: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor"/>
      <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor"/>
      <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor"/>
      <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor"/>
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
    </svg>
  ),
  Settings: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
};

const defaultDesign = {
  bgColor: "#0f1117",
  containerBg: "#1a1d2e",
  textColor: "#e2e8f0",
  accentColor: "#00d4ff",
  fontFamily: "Georgia, serif",
  fontSize: "16",
  borderRadius: "8",
  padding: "40",
  headerBg: "#00d4ff",
  headerTextColor: "#0f1117",
  buttonBg: "#00d4ff",
  buttonTextColor: "#0f1117",
};

const defaultSmtp = {
  host: "",
  port: "587",
  user: "",
  pass: "",
  fromName: "",
  fromEmail: "",
  secure: false,
};

const campaigns = [
  { id: 1, name: "Spring Sale 2025", status: "sent", sent: 1240, opened: 534, clicked: 89, date: "Apr 10" },
  { id: 2, name: "Product Launch", status: "sending", sent: 320, opened: 141, clicked: 22, date: "Apr 18" },
  { id: 3, name: "Newsletter #12", status: "draft", sent: 0, opened: 0, clicked: 0, date: "Apr 20" },
];

export default function MailCommand() {
  const [tab, setTab] = useState("Dashboard");
  const [smtp, setSmtp] = useState(defaultSmtp);
  const [design, setDesign] = useState(defaultDesign);
  const [emailsPerHour, setEmailsPerHour] = useState(500);
  const [emailsPerMinute, setEmailsPerMinute] = useState(8);
  const [batchSize, setBatchSize] = useState(10);
  const [batchDelay, setBatchDelay] = useState(5);
  const [rateMode, setRateMode] = useState("hour"); // "hour" | "minute"

  const syncFromHour = (val) => {
    setEmailsPerHour(val);
    setEmailsPerMinute(Math.max(1, Math.round(val / 60)));
  };
  const syncFromMinute = (val) => {
    setEmailsPerMinute(val);
    setEmailsPerHour(val * 60);
  };
  const [subject, setSubject] = useState("");
  const [preheader, setPreheader] = useState("");
  const [bodyHtml, setBodyHtml] = useState("<h2>Hello {{first_name}},</h2>\n<p>We have an exciting offer just for you!</p>\n<p>Use code <strong>SAVE20</strong> for 20% off your next purchase.</p>\n<br/>\n<a href='#' class='btn'>Shop Now →</a>");
  const [recipients, setRecipients] = useState([
    { id: 1, email: "alice@example.com", name: "Alice Johnson", tags: ["vip"] },
    { id: 2, email: "bob@example.com", name: "Bob Smith", tags: ["newsletter"] },
    { id: 3, email: "carol@example.com", name: "Carol White", tags: ["vip", "newsletter"] },
  ]);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [bulkInput, setBulkInput] = useState("");
  const [showBulk, setShowBulk] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [toast, setToast] = useState(null);
  const [smtpTested, setSmtpTested] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [compliance, setCompliance] = useState({
    "Auto-add Unsubscribe Link": true,
    "Track Email Opens": true,
    "Track Link Clicks": true,
    "Bounce Handling": false,
    "Spam Score Check (Before Send)": false,
  });
  const editorRef = useRef(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const testSmtp = async () => {
    if (!smtp.host || !smtp.user) { showToast("Fill in SMTP host & user first", "error"); return; }
    showToast("Connecting to SMTP server…", "info");
    try {
      const res = await fetch("http://localhost:3001/api/test-smtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(smtp),
      });
      const data = await res.json();
      if (data.success) { setSmtpTested(true); showToast(data.message, "success"); }
      else { setSmtpTested(false); showToast(data.message, "error"); }
    } catch {
      showToast("Cannot reach backend — is server.js running on port 3001?", "error");
    }
  };

  const addRecipient = () => {
    if (!newEmail.includes("@")) { showToast("Enter a valid email", "error"); return; }
    setRecipients(r => [...r, { id: Date.now(), email: newEmail, name: newName || newEmail.split("@")[0], tags: [] }]);
    setNewEmail(""); setNewName("");
    showToast("Recipient added");
  };

  const importBulk = () => {
    const lines = bulkInput.split("\n").filter(Boolean);
    const added = [];
    lines.forEach(line => {
      const parts = line.split(",");
      const email = parts[0]?.trim();
      const name = parts[1]?.trim() || email?.split("@")[0] || "";
      if (email?.includes("@")) added.push({ id: Date.now() + Math.random(), email, name, tags: [] });
    });
    setRecipients(r => [...r, ...added]);
    setBulkInput(""); setShowBulk(false);
    showToast(`Imported ${added.length} recipients`);
  };

  const removeRecipient = (id) => setRecipients(r => r.filter(x => x.id !== id));

  const startSend = async () => {
    if (!subject) { showToast("Add a subject line first", "error"); return; }
    if (recipients.length === 0) { showToast("No recipients added", "error"); return; }
    if (!smtpTested) { showToast("Please test your SMTP connection first (Settings tab)", "error"); return; }

    setSending(true); setSendProgress(0);
    showToast("Campaign started — sending now…", "info");

    try {
      const res = await fetch("http://localhost:3001/api/send-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          smtp,
          subject,
          preheader,
          bodyHtml,
          design,
          recipients,
          batchSize,
          batchDelay,
          emailsPerMinute,
        }),
      });

      // Read the SSE stream
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop(); // keep incomplete line
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const event = JSON.parse(line.replace("data: ", ""));
            if (event.type === "progress") {
              setSendProgress(event.percent);
            } else if (event.type === "batch_pause") {
              showToast(`Batch pause — ${event.pauseSeconds}s cooldown…`, "info");
            } else if (event.type === "error") {
              showToast(event.message, "error");
              setSending(false);
            } else if (event.type === "done") {
              setSendProgress(100);
              setSending(false);
              showToast(`✓ Done! Sent: ${event.sent} · Failed: ${event.failed}`, event.failed > 0 ? "info" : "success");
            }
          } catch { /* skip malformed line */ }
        }
      }
    } catch {
      setSending(false);
      showToast("Cannot reach backend — is server.js running on port 3001?", "error");
    }
  };

  const emailPreviewHtml = `
    <div style="background:${design.bgColor};padding:20px;font-family:${design.fontFamily};">
      <div style="max-width:600px;margin:0 auto;background:${design.containerBg};border-radius:${design.borderRadius}px;overflow:hidden;">
        <div style="background:${design.headerBg};padding:${design.padding}px;text-align:center;">
          <h1 style="color:${design.headerTextColor};margin:0;font-size:24px;">Your Brand</h1>
        </div>
        <div style="padding:${design.padding}px;color:${design.textColor};font-size:${design.fontSize}px;line-height:1.7;">
          ${bodyHtml.replace(/<a href='#' class='btn'>(.*?)<\/a>/g,
            `<a href="#" style="display:inline-block;background:${design.buttonBg};color:${design.buttonTextColor};padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:700;margin-top:12px;">$1</a>`
          )}
        </div>
        <div style="background:${design.headerBg}22;padding:20px;text-align:center;font-size:12px;color:${design.textColor}88;">
          Unsubscribe · Privacy Policy · © 2025
        </div>
      </div>
    </div>`;

  const statCard = (label, value, sub, color) => (
    <div key={label} style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: "20px 24px" }}>
      <div style={{ fontSize: 12, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color, fontFamily: "'Courier New', monospace" }}>{value}</div>
      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>{sub}</div>
    </div>
  );

  const inputStyle = { background: "#0d0f1a", border: "1px solid #2a2d3e", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, width: "100%", outline: "none", fontFamily: "inherit", boxSizing: "border-box" };
  const labelStyle = { fontSize: 12, color: "#9ca3af", marginBottom: 6, display: "block", textTransform: "uppercase", letterSpacing: 0.8 };
  const sectionTitle = (t) => <div style={{ fontSize: 11, color: "#00d4ff", textTransform: "uppercase", letterSpacing: 2, fontWeight: 700, marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid #1a2030" }}>{t}</div>;

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0a0c14", color: "#e2e8f0", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", overflow: "hidden", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0a0c14; } ::-webkit-scrollbar-thumb { background: #2a2d3e; border-radius: 4px; }
        input:focus, textarea:focus, select:focus { border-color: #00d4ff !important; box-shadow: 0 0 0 2px #00d4ff22 !important; }
        .nav-item:hover { background: #1a1d2e !important; }
        .btn-primary { background: #00d4ff; color: #0a0c14; border: none; padding: 10px 22px; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit; transition: all 0.2s; }
        .btn-primary:hover { background: #00b8db; transform: translateY(-1px); box-shadow: 0 4px 16px #00d4ff44; }
        .btn-secondary { background: transparent; color: #00d4ff; border: 1px solid #00d4ff44; padding: 10px 22px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; font-family: inherit; transition: all 0.2s; }
        .btn-secondary:hover { background: #00d4ff11; }
        .btn-danger { background: transparent; color: #ff4d4d; border: 1px solid #ff4d4d44; padding: 6px 14px; border-radius: 6px; font-size: 12px; cursor: pointer; font-family: inherit; transition: all 0.2s; }
        .btn-danger:hover { background: #ff4d4d22; }
        .tool-btn { background: #1a1d2e; border: 1px solid #2a2d3e; color: #e2e8f0; padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer; font-family: inherit; transition: all 0.15s; }
        .tool-btn:hover { border-color: #00d4ff66; color: #00d4ff; }
        .row-hover:hover { background: #1a1d2e55 !important; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @keyframes slideIn { from{transform:translateX(100%);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .fade-in { animation: fadeIn 0.3s ease; }
        .progress-bar { animation: pulse 1.5s infinite; }
        input[type=range] { -webkit-appearance:none; height:4px; background:#2a2d3e; border-radius:4px; outline:none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; background:#00d4ff; border-radius:50%; cursor:pointer; box-shadow:0 0 8px #00d4ff66; }
        input[type=color] { padding:2px; cursor:pointer; }
      `}</style>

      {/* SIDEBAR */}
      <div style={{ width: 220, background: "#0d0f1a", borderRight: "1px solid #1a1d2e", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid #1a1d2e" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, background: "linear-gradient(135deg,#00d4ff,#0099bb)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: "#fff", letterSpacing: -0.3 }}>MailCommand</div>
              <div style={{ fontSize: 10, color: "#00d4ff", letterSpacing: 1 }}>PRO</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "12px 10px" }}>
          {NAV.map(n => {
            const Icon = ICONS[n];
            const active = tab === n;
            return (
              <button key={n} className="nav-item" onClick={() => setTab(n)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 8, border: "none", background: active ? "#1a1d2e" : "transparent", color: active ? "#00d4ff" : "#8892a4", cursor: "pointer", fontSize: 14, fontWeight: active ? 600 : 400, fontFamily: "inherit", marginBottom: 2, transition: "all 0.15s", textAlign: "left" }}>
                <Icon />
                {n}
                {active && <div style={{ marginLeft: "auto", width: 4, height: 4, borderRadius: "50%", background: "#00d4ff" }} />}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: 16, borderTop: "1px solid #1a1d2e" }}>
          <div style={{ background: "#1a1d2e", borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>SMTP Status</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: smtpTested ? "#22c55e" : "#6b7280", boxShadow: smtpTested ? "0 0 6px #22c55e" : "none" }} />
              <span style={{ fontSize: 12, color: smtpTested ? "#22c55e" : "#6b7280", fontWeight: 600 }}>{smtpTested ? "Connected" : "Not Connected"}</span>
            </div>
            <div style={{ fontSize: 10, color: "#374151", marginTop: 4 }}>{smtp.host || "No server configured"}</div>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
        {/* TOPBAR */}
        <div style={{ background: "#0d0f1a", borderBottom: "1px solid #1a1d2e", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff", letterSpacing: -0.5 }}>{tab}</div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
              {tab === "Dashboard" && "Campaign overview & analytics"}
              {tab === "Compose" && "Build your email campaign"}
              {tab === "Recipients" && `${recipients.length} contacts in list`}
              {tab === "Design" && "Customize email appearance"}
              {tab === "Settings" && "SMTP & delivery configuration"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {tab === "Compose" && (
              <>
                <button className="btn-secondary" onClick={() => setShowPreview(true)}>Preview</button>
                <button className="btn-primary" onClick={startSend} disabled={sending}>{sending ? "Sending…" : `Send to ${recipients.length} Recipients`}</button>
              </>
            )}
            {tab === "Recipients" && <button className="btn-primary" onClick={() => setShowBulk(true)}>Bulk Import</button>}
            {tab === "Settings" && <button className="btn-primary" onClick={testSmtp}>Test Connection</button>}
          </div>
        </div>

        {/* SEND PROGRESS */}
        {sending && (
          <div style={{ background: "#0d1a1a", borderBottom: "1px solid #00d4ff33", padding: "10px 28px", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 13, color: "#00d4ff", fontWeight: 600 }}>Sending campaign…</div>
            <div style={{ flex: 1, height: 6, background: "#1a2d2d", borderRadius: 3, overflow: "hidden" }}>
              <div className="progress-bar" style={{ width: `${Math.min(sendProgress, 100)}%`, height: "100%", background: "linear-gradient(90deg,#00d4ff,#00ffa3)", borderRadius: 3, transition: "width 0.2s" }} />
            </div>
            <div style={{ fontSize: 13, color: "#6b7280", fontFamily: "'Space Mono', monospace" }}>{Math.min(Math.round(sendProgress), 100)}%</div>
          </div>
        )}

        <div style={{ flex: 1, padding: 28 }} className="fade-in">

          {/* ——— DASHBOARD ——— */}
          {tab === "Dashboard" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
                {statCard("Total Sent", "1,560", "All time", "#00d4ff")}
                {statCard("Open Rate", "43.2%", "Industry avg: 21%", "#00ffa3")}
                {statCard("Click Rate", "7.1%", "Industry avg: 2.5%", "#f59e0b")}
                {statCard("Recipients", recipients.length, "Active contacts", "#a78bfa")}
              </div>
              {sectionTitle("Recent Campaigns")}
              <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "12px 20px", borderBottom: "1px solid #2a2d3e", fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1 }}>
                  <span>Campaign</span><span>Status</span><span>Sent</span><span>Opened</span><span>Clicked</span>
                </div>
                {campaigns.map(c => (
                  <div key={c.id} className="row-hover" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "16px 20px", borderBottom: "1px solid #1a1d2e", alignItems: "center", transition: "background 0.15s" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{c.date}</div>
                    </div>
                    <div>
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: c.status === "sent" ? "#22c55e22" : c.status === "sending" ? "#f59e0b22" : "#6b728022", color: c.status === "sent" ? "#22c55e" : c.status === "sending" ? "#f59e0b" : "#9ca3af" }}>
                        {c.status}
                      </span>
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13 }}>{c.sent.toLocaleString()}</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#00ffa3" }}>{c.sent > 0 ? Math.round(c.opened / c.sent * 100) + "%" : "—"}</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#f59e0b" }}>{c.sent > 0 ? Math.round(c.clicked / c.sent * 100) + "%" : "—"}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 24, background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20 }}>
                {sectionTitle("Sending Rate — Current Config")}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
                  {[
                    ["Emails / Hour", emailsPerHour.toLocaleString(), "#00d4ff"],
                    ["Emails / Minute", emailsPerMinute.toLocaleString(), "#a78bfa"],
                    ["Emails / Second", (emailsPerHour / 3600).toFixed(2), "#f59e0b"],
                    ["Batch Size", batchSize, "#00ffa3"],
                    ["Batch Delay", `${batchDelay}s`, "#22c55e"],
                  ].map(([label, val, color]) => (
                    <div key={label} style={{ textAlign: "center", padding: 14, background: "#0d0f1a", borderRadius: 10 }}>
                      <div style={{ fontSize: 22, fontWeight: 800, color, fontFamily: "'Space Mono', monospace" }}>{val}</div>
                      <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>{label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, padding: 12, background: "#0d0f1a", borderRadius: 8, fontSize: 12, color: "#6b7280" }}>
                  Est. time to send to <strong style={{ color: "#e2e8f0" }}>{recipients.length}</strong> recipients:{" "}
                  <strong style={{ color: "#00d4ff" }}>{recipients.length === 0 ? "0 min" : emailsPerHour >= 60 ? `${Math.ceil(recipients.length / emailsPerMinute)} min` : `${Math.ceil(recipients.length / (emailsPerHour / 60))} min`}</strong>
                </div>
              </div>
            </div>
          )}

          {/* ——— COMPOSE ——— */}
          {tab === "Compose" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24 }}>
              <div>
                {sectionTitle("Campaign Details")}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
                  <div>
                    <label style={labelStyle}>Subject Line *</label>
                    <input style={inputStyle} value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Your exclusive offer inside 🎁" />
                  </div>
                  <div>
                    <label style={labelStyle}>Preheader Text</label>
                    <input style={inputStyle} value={preheader} onChange={e => setPreheader(e.target.value)} placeholder="Preview text after subject..." />
                  </div>
                </div>

                {sectionTitle("Email Body")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, overflow: "hidden" }}>
                  {/* Toolbar */}
                  <div style={{ display: "flex", gap: 6, padding: "10px 14px", borderBottom: "1px solid #2a2d3e", flexWrap: "wrap", alignItems: "center" }}>
                    {[["B", "bold"], ["I", "italic"], ["U", "underline"], ["S", "strikeThrough"]].map(([l, c]) => (
                      <button key={c} className="tool-btn" onMouseDown={e => { e.preventDefault(); document.execCommand(c); }} style={{ fontWeight: l === "B" ? 700 : 400, fontStyle: l === "I" ? "italic" : "normal", textDecoration: l === "U" ? "underline" : l === "S" ? "line-through" : "none" }}>{l}</button>
                    ))}
                    <div style={{ width: 1, height: 24, background: "#2a2d3e", margin: "0 4px" }} />
                    {[["H1", "formatBlock", "h1"], ["H2", "formatBlock", "h2"], ["P", "formatBlock", "p"]].map(([l, c, v]) => (
                      <button key={l} className="tool-btn" onMouseDown={e => { e.preventDefault(); document.execCommand(c, false, v); }}>{l}</button>
                    ))}
                    <div style={{ width: 1, height: 24, background: "#2a2d3e", margin: "0 4px" }} />
                    {[["≡", "justifyLeft"], ["≡", "justifyCenter"], ["≡", "justifyRight"]].map(([l, c], i) => (
                      <button key={c} className="tool-btn" onMouseDown={e => { e.preventDefault(); document.execCommand(c); }}>{["⬜L", "⬜C", "⬜R"][i]}</button>
                    ))}
                    <div style={{ width: 1, height: 24, background: "#2a2d3e", margin: "0 4px" }} />
                    <select onMouseDown={e => e.stopPropagation()} onChange={e => document.execCommand("fontSize", false, e.target.value)} style={{ ...inputStyle, width: 80, padding: "4px 8px", fontSize: 12 }}>
                      {[1,2,3,4,5,6,7].map(s => <option key={s} value={s}>Size {s}</option>)}
                    </select>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ fontSize: 11, color: "#6b7280" }}>Color</span>
                      <input type="color" defaultValue="#00d4ff" onInput={e => document.execCommand("foreColor", false, e.target.value)} style={{ width: 32, height: 28, background: "none", border: "1px solid #2a2d3e", borderRadius: 4, padding: 2, cursor: "pointer" }} />
                    </div>
                  </div>
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={e => setBodyHtml(e.currentTarget.innerHTML)}
                    dangerouslySetInnerHTML={{ __html: bodyHtml }}
                    style={{ minHeight: 320, padding: 20, outline: "none", fontSize: 15, lineHeight: 1.7, color: "#e2e8f0" }}
                  />
                </div>

                <div style={{ marginTop: 12, padding: 14, background: "#0d1a22", border: "1px solid #00d4ff22", borderRadius: 10, fontSize: 12, color: "#6b7280" }}>
                  <strong style={{ color: "#00d4ff" }}>Merge Tags:</strong>{" "}
                  {["{{first_name}}", "{{last_name}}", "{{email}}", "{{unsubscribe_link}}"].map(t => (
                    <button key={t} className="tool-btn" style={{ marginLeft: 6, fontSize: 11 }} onClick={() => { if (editorRef.current) { editorRef.current.focus(); document.execCommand("insertText", false, t); } }}>{t}</button>
                  ))}
                </div>
              </div>

              {/* Right panel */}
              <div>
                {sectionTitle("Live Preview")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, overflow: "hidden", marginBottom: 20 }}>
                  <div style={{ padding: "10px 14px", borderBottom: "1px solid #2a2d3e", fontSize: 11, color: "#6b7280", display: "flex", gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ff5f56", marginTop: 2 }} />
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ffbd2e", marginTop: 2 }} />
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#27c93f", marginTop: 2 }} />
                    <span style={{ marginLeft: 8 }}>Email Preview</span>
                  </div>
                  <div style={{ padding: 8 }}>
                    <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 6 }}>Subject: <span style={{ color: "#e2e8f0" }}>{subject || "(no subject)"}</span></div>
                    <div style={{ fontSize: 10, color: "#374151", marginBottom: 8 }}>Preheader: <span style={{ color: "#9ca3af" }}>{preheader || "(none)"}</span></div>
                    <div style={{ transform: "scale(0.55)", transformOrigin: "top left", width: "181%", pointerEvents: "none" }}>
                      <div dangerouslySetInnerHTML={{ __html: emailPreviewHtml }} />
                    </div>
                  </div>
                </div>

                {sectionTitle("Send Summary")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 16 }}>
                  {[
                    ["Recipients", recipients.length],
                    ["Rate / Hour", emailsPerHour.toLocaleString()],
                    ["Rate / Minute", emailsPerMinute.toLocaleString()],
                    ["Batch Size", batchSize],
                    ["Batch Delay", `${batchDelay}s`],
                    ["Est. Duration", recipients.length === 0 ? "0 min" : `${Math.ceil(recipients.length / emailsPerMinute)} min`],
                    ["From", smtp.fromEmail || "Not configured"],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1a1d2e", fontSize: 13 }}>
                      <span style={{ color: "#6b7280" }}>{k}</span>
                      <span style={{ fontWeight: 600, color: "#e2e8f0", fontFamily: k === "Rate" || k === "Est. Duration" ? "'Space Mono', monospace" : "inherit" }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ——— RECIPIENTS ——— */}
          {tab === "Recipients" && (
            <div>
              {sectionTitle("Add Recipient")}
              <div style={{ display: "flex", gap: 12, marginBottom: 24, alignItems: "flex-end" }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Email Address *</label>
                  <input style={inputStyle} value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="name@example.com" onKeyDown={e => e.key === "Enter" && addRecipient()} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Full Name</label>
                  <input style={inputStyle} value={newName} onChange={e => setNewName(e.target.value)} placeholder="Optional" onKeyDown={e => e.key === "Enter" && addRecipient()} />
                </div>
                <button className="btn-primary" onClick={addRecipient}>Add</button>
              </div>

              {showBulk && (
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20, marginBottom: 20 }}>
                  {sectionTitle("Bulk Import — CSV Format")}
                  <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 10 }}>One per line: <code style={{ color: "#00d4ff", background: "#0d1a22", padding: "2px 6px", borderRadius: 4 }}>email@example.com, Full Name</code></div>
                  <textarea value={bulkInput} onChange={e => setBulkInput(e.target.value)} placeholder="alice@example.com, Alice Johnson&#10;bob@example.com, Bob Smith&#10;carol@example.com" style={{ ...inputStyle, height: 140, resize: "vertical", fontFamily: "'Space Mono', monospace", fontSize: 12 }} />
                  <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                    <button className="btn-primary" onClick={importBulk}>Import {bulkInput.split("\n").filter(Boolean).length} Rows</button>
                    <button className="btn-secondary" onClick={() => setShowBulk(false)}>Cancel</button>
                  </div>
                </div>
              )}

              {sectionTitle(`Contact List — ${recipients.length} Recipients`)}
              <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", padding: "12px 20px", borderBottom: "1px solid #2a2d3e", fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1 }}>
                  <span>Email</span><span>Name</span><span>Tags</span><span>Actions</span>
                </div>
                {recipients.length === 0 && (
                  <div style={{ padding: 40, textAlign: "center", color: "#374151" }}>No recipients yet. Add some above.</div>
                )}
                {recipients.map(r => (
                  <div key={r.id} className="row-hover" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", padding: "12px 20px", borderBottom: "1px solid #1a1d2e", alignItems: "center", transition: "background 0.15s" }}>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "#00d4ff" }}>{r.email}</div>
                    <div style={{ fontSize: 13 }}>{r.name}</div>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {r.tags.map(t => (
                        <span key={t} style={{ background: "#1a2d3e", color: "#00d4ff", padding: "2px 8px", borderRadius: 12, fontSize: 10, fontWeight: 600 }}>{t}</span>
                      ))}
                      {r.tags.length === 0 && <span style={{ color: "#374151", fontSize: 12 }}>—</span>}
                    </div>
                    <button className="btn-danger" onClick={() => removeRecipient(r.id)}>Remove</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ——— DESIGN ——— */}
          {tab === "Design" && (
            <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 24 }}>
              <div>
                {sectionTitle("Email Theme")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20 }}>
                  {[
                    ["Body Background", "bgColor"],
                    ["Container BG", "containerBg"],
                    ["Text Color", "textColor"],
                    ["Accent / Link Color", "accentColor"],
                    ["Header Background", "headerBg"],
                    ["Header Text Color", "headerTextColor"],
                    ["Button Color", "buttonBg"],
                    ["Button Text", "buttonTextColor"],
                  ].map(([label, key]) => (
                    <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #1a1d2e" }}>
                      <label style={{ fontSize: 13, color: "#9ca3af" }}>{label}</label>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 11, color: "#4b5563", fontFamily: "'Space Mono', monospace" }}>{design[key]}</span>
                        <input type="color" value={design[key]} onChange={e => setDesign(d => ({ ...d, [key]: e.target.value }))} style={{ width: 36, height: 28, borderRadius: 6, border: "1px solid #2a2d3e", background: "none", cursor: "pointer" }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 20 }}>
                  {sectionTitle("Typography & Layout")}
                  <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20 }}>
                    <div style={{ marginBottom: 16 }}>
                      <label style={labelStyle}>Font Family</label>
                      <select value={design.fontFamily} onChange={e => setDesign(d => ({ ...d, fontFamily: e.target.value }))} style={{ ...inputStyle }}>
                        {["Georgia, serif", "Arial, sans-serif", "'Courier New', monospace", "Verdana, sans-serif", "'Times New Roman', serif", "Trebuchet MS, sans-serif"].map(f => <option key={f} value={f}>{f.split(",")[0]}</option>)}
                      </select>
                    </div>
                    {[["Font Size (px)", "fontSize", 10, 32], ["Border Radius (px)", "borderRadius", 0, 32], ["Container Padding (px)", "padding", 10, 80]].map(([label, key, min, max]) => (
                      <div key={key} style={{ marginBottom: 16 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <label style={{ ...labelStyle, marginBottom: 0 }}>{label}</label>
                          <span style={{ fontSize: 12, color: "#00d4ff", fontFamily: "'Space Mono', monospace" }}>{design[key]}px</span>
                        </div>
                        <input type="range" min={min} max={max} value={design[key]} onChange={e => setDesign(d => ({ ...d, [key]: e.target.value }))} style={{ width: "100%" }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                {sectionTitle("Live Email Preview")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, overflow: "hidden", position: "sticky", top: 0 }}>
                  <div style={{ padding: "10px 14px", borderBottom: "1px solid #2a2d3e", fontSize: 11, color: "#6b7280", display: "flex", gap: 6, alignItems: "center" }}>
                    {["#ff5f56", "#ffbd2e", "#27c93f"].map(c => <div key={c} style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />)}
                    <span style={{ marginLeft: 8 }}>Rendered Preview</span>
                  </div>
                  <div style={{ overflowY: "auto", maxHeight: 600 }}>
                    <div dangerouslySetInnerHTML={{ __html: emailPreviewHtml }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ——— SETTINGS ——— */}
          {tab === "Settings" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <div>
                {sectionTitle("SMTP Configuration")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                    <div>
                      <label style={labelStyle}>SMTP Host *</label>
                      <input style={inputStyle} value={smtp.host} onChange={e => setSmtp(s => ({ ...s, host: e.target.value }))} placeholder="smtp.gmail.com" />
                    </div>
                    <div>
                      <label style={labelStyle}>Port</label>
                      <select value={smtp.port} onChange={e => setSmtp(s => ({ ...s, port: e.target.value }))} style={inputStyle}>
                        {["25", "465", "587", "2525"].map(p => <option key={p} value={p}>{p} {p === "587" ? "(TLS)" : p === "465" ? "(SSL)" : p === "25" ? "(SMTP)" : "(Alt)"}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>Username / Email *</label>
                    <input style={inputStyle} value={smtp.user} onChange={e => setSmtp(s => ({ ...s, user: e.target.value }))} placeholder="your@email.com" type="email" />
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>Password / App Password</label>
                    <input style={inputStyle} value={smtp.pass} onChange={e => setSmtp(s => ({ ...s, pass: e.target.value }))} placeholder="••••••••••••" type="password" />
                  </div>
                  <div style={{ padding: "12px 14px", background: "#0d1a0d", border: "1px solid #22c55e22", borderRadius: 8, marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="checkbox" id="ssl" checked={smtp.secure} onChange={e => setSmtp(s => ({ ...s, secure: e.target.checked }))} style={{ accentColor: "#00d4ff", width: 14, height: 14 }} />
                      <label htmlFor="ssl" style={{ fontSize: 13, color: "#9ca3af", cursor: "pointer" }}>Use SSL/TLS (enable for port 465)</label>
                    </div>
                  </div>
                  <button className="btn-primary" style={{ width: "100%" }} onClick={testSmtp}>
                    {smtpTested ? "✓ Re-Test Connection" : "Test SMTP Connection"}
                  </button>
                </div>

                {sectionTitle("Sender Identity")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20 }}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>From Name</label>
                    <input style={inputStyle} value={smtp.fromName} onChange={e => setSmtp(s => ({ ...s, fromName: e.target.value }))} placeholder="Your Company Name" />
                  </div>
                  <div>
                    <label style={labelStyle}>From Email</label>
                    <input style={inputStyle} value={smtp.fromEmail} onChange={e => setSmtp(s => ({ ...s, fromEmail: e.target.value }))} placeholder="noreply@yourcompany.com" type="email" />
                  </div>
                </div>
              </div>

              <div>
                {sectionTitle("Delivery Rate Control")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20, marginBottom: 20 }}>

                  {/* Mode toggle */}
                  <div style={{ display: "flex", background: "#0d0f1a", borderRadius: 8, padding: 4, marginBottom: 20, gap: 4 }}>
                    {["hour", "minute"].map(m => (
                      <button key={m} onClick={() => setRateMode(m)} style={{ flex: 1, padding: "8px 0", borderRadius: 6, border: "none", background: rateMode === m ? "#00d4ff" : "transparent", color: rateMode === m ? "#0a0c14" : "#6b7280", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
                        Per {m.charAt(0).toUpperCase() + m.slice(1)}
                      </button>
                    ))}
                  </div>

                  {/* Per Hour */}
                  {rateMode === "hour" && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <label style={labelStyle}>Emails Per Hour</label>
                        <input
                          type="number" min={60} max={300000} step={60}
                          value={emailsPerHour}
                          onChange={e => syncFromHour(Math.max(60, Number(e.target.value)))}
                          style={{ ...inputStyle, width: 100, textAlign: "center", fontSize: 16, fontWeight: 800, color: "#00d4ff", fontFamily: "'Space Mono', monospace" }}
                        />
                      </div>
                      <input type="range" min={60} max={10000} step={60} value={emailsPerHour} onChange={e => syncFromHour(Number(e.target.value))} style={{ width: "100%", marginBottom: 8 }} />
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#374151" }}>
                        <span>60 (Gentle)</span><span>1,000 (Standard)</span><span>10,000 (Blast)</span>
                      </div>
                    </div>
                  )}

                  {/* Per Minute */}
                  {rateMode === "minute" && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <label style={labelStyle}>Emails Per Minute</label>
                        <input
                          type="number" min={1} max={5000} step={1}
                          value={emailsPerMinute}
                          onChange={e => syncFromMinute(Math.max(1, Number(e.target.value)))}
                          style={{ ...inputStyle, width: 100, textAlign: "center", fontSize: 16, fontWeight: 800, color: "#a78bfa", fontFamily: "'Space Mono', monospace" }}
                        />
                      </div>
                      <input type="range" min={1} max={500} step={1} value={emailsPerMinute} onChange={e => syncFromMinute(Number(e.target.value))} style={{ width: "100%", marginBottom: 8 }} />
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#374151" }}>
                        <span>1 (Gentle)</span><span>60 (Standard)</span><span>500 (Blast)</span>
                      </div>
                    </div>
                  )}

                  {/* Live conversion display */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
                    {[
                      ["/ Hour", emailsPerHour.toLocaleString(), "#00d4ff"],
                      ["/ Minute", emailsPerMinute.toLocaleString(), "#a78bfa"],
                      ["/ Second", (emailsPerHour / 3600).toFixed(2), "#f59e0b"],
                    ].map(([label, val, color]) => (
                      <div key={label} style={{ textAlign: "center", padding: "10px 8px", background: "#0d0f1a", borderRadius: 8 }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color, fontFamily: "'Space Mono', monospace" }}>{val}</div>
                        <div style={{ fontSize: 10, color: "#4b5563", marginTop: 3 }}>{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Batch Size */}
                  <div style={{ marginBottom: 20, paddingTop: 16, borderTop: "1px solid #1a1d2e" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <div>
                        <label style={labelStyle}>Batch Size</label>
                        <div style={{ fontSize: 11, color: "#4b5563", marginTop: -4 }}>Emails sent per batch before pausing</div>
                      </div>
                      <input
                        type="number" min={1} max={500}
                        value={batchSize}
                        onChange={e => setBatchSize(Math.max(1, Number(e.target.value)))}
                        style={{ ...inputStyle, width: 80, textAlign: "center", fontSize: 16, fontWeight: 800, color: "#00ffa3", fontFamily: "'Space Mono', monospace" }}
                      />
                    </div>
                    <input type="range" min={1} max={200} step={1} value={batchSize} onChange={e => setBatchSize(Number(e.target.value))} style={{ width: "100%" }} />
                  </div>

                  {/* Batch Delay */}
                  <div style={{ paddingTop: 16, borderTop: "1px solid #1a1d2e" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <div>
                        <label style={labelStyle}>Batch Delay (seconds)</label>
                        <div style={{ fontSize: 11, color: "#4b5563", marginTop: -4 }}>Pause between each batch</div>
                      </div>
                      <input
                        type="number" min={1} max={300}
                        value={batchDelay}
                        onChange={e => setBatchDelay(Math.max(1, Number(e.target.value)))}
                        style={{ ...inputStyle, width: 80, textAlign: "center", fontSize: 16, fontWeight: 800, color: "#22c55e", fontFamily: "'Space Mono', monospace" }}
                      />
                    </div>
                    <input type="range" min={1} max={120} step={1} value={batchDelay} onChange={e => setBatchDelay(Number(e.target.value))} style={{ width: "100%" }} />
                    <div style={{ marginTop: 12, padding: 12, background: "#0d1a0d", border: "1px solid #22c55e22", borderRadius: 8, fontSize: 12, color: "#6b7280" }}>
                      Sending <strong style={{ color: "#00ffa3" }}>{batchSize}</strong> emails every <strong style={{ color: "#22c55e" }}>{batchDelay}s</strong> → <strong style={{ color: "#00d4ff" }}>{Math.round(batchSize / batchDelay * 60)}/min</strong> effective rate
                    </div>
                  </div>
                </div>

                {sectionTitle("Compliance & Safety")}
                <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 12, padding: 20 }}>
                  {Object.keys(compliance).map((label) => {
                    const checked = compliance[label];
                    return (
                      <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #1a1d2e" }}>
                        <span style={{ fontSize: 13, color: "#9ca3af" }}>{label}</span>
                        <div onClick={() => setCompliance(c => ({ ...c, [label]: !c[label] }))} style={{ width: 40, height: 22, background: checked ? "#00d4ff" : "#2a2d3e", borderRadius: 11, position: "relative", cursor: "pointer", transition: "background 0.2s" }}>
                          <div style={{ position: "absolute", width: 16, height: 16, background: "#fff", borderRadius: "50%", top: 3, left: checked ? 21 : 3, transition: "left 0.2s", boxShadow: "0 1px 4px #0006" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {sectionTitle("Common SMTP Providers")}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[
                    { name: "Gmail", host: "smtp.gmail.com", port: "587" },
                    { name: "Outlook", host: "smtp.office365.com", port: "587" },
                    { name: "SendGrid", host: "smtp.sendgrid.net", port: "587" },
                    { name: "Mailgun", host: "smtp.mailgun.org", port: "587" },
                    { name: "Amazon SES", host: "email-smtp.us-east-1.amazonaws.com", port: "587" },
                    { name: "Brevo", host: "smtp-relay.brevo.com", port: "587" },
                  ].map(p => (
                    <button key={p.name} className="btn-secondary" onClick={() => { setSmtp(s => ({ ...s, host: p.host, port: p.port })); showToast(`${p.name} preset loaded`); }} style={{ fontSize: 12, padding: "8px 12px", textAlign: "left" }}>
                      {p.name}<br /><span style={{ fontSize: 10, color: "#4b5563", fontFamily: "'Space Mono', monospace" }}>{p.host}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULL PREVIEW MODAL */}
      {showPreview && (
        <div style={{ position: "fixed", inset: 0, background: "#000a", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowPreview(false)}>
          <div style={{ background: "#161929", border: "1px solid #2a2d3e", borderRadius: 16, maxWidth: 680, width: "90%", maxHeight: "85vh", overflow: "hidden", display: "flex", flexDirection: "column" }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: "14px 20px", borderBottom: "1px solid #2a2d3e", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 700, color: "#fff" }}>Email Preview</div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>Subject: {subject || "(no subject)"}</div>
              </div>
              <button className="btn-secondary" onClick={() => setShowPreview(false)}>Close</button>
            </div>
            <div style={{ overflowY: "auto", flex: 1 }}>
              <div dangerouslySetInnerHTML={{ __html: emailPreviewHtml }} />
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, background: toast.type === "error" ? "#2d1a1a" : toast.type === "info" ? "#0d1a2d" : "#0d2d1a", border: `1px solid ${toast.type === "error" ? "#ff4d4d44" : toast.type === "info" ? "#00d4ff44" : "#22c55e44"}`, borderRadius: 10, padding: "12px 20px", color: toast.type === "error" ? "#ff4d4d" : toast.type === "info" ? "#00d4ff" : "#22c55e", fontSize: 13, fontWeight: 600, boxShadow: "0 8px 32px #0008", animation: "slideIn 0.3s ease" }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
