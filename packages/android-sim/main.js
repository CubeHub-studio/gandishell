(function () {
  "use strict";

  var phoneWindow = null;
  var packageName = "android-sim";

  function simulatorHTML() {
    return String.raw\`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Android Simulator</title>
<style>
:root{color-scheme:dark;font-family:Roboto,"Arial",sans-serif;background:#101318;color:#f2f3f7}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 20%,#263448,#101318 65%);padding:18px}
.phone{width:min(390px,100%);height:min(820px,calc(100vh - 36px));min-height:560px;border:8px solid #252a32;border-radius:42px;background:#101722;overflow:hidden;position:relative;box-shadow:0 24px 80px #0009;display:flex;flex-direction:column}
.status{height:34px;flex:none;padding:8px 23px 4px;display:flex;justify-content:space-between;font-size:12px;background:#17202c}
.status-right{letter-spacing:2px}
.screen{flex:1;min-height:0;position:relative;overflow:hidden;background:linear-gradient(155deg,#243e5c,#19283b 48%,#34465a)}
.home{height:100%;padding:22px 20px 18px;display:flex;flex-direction:column}
.date{font-size:14px;color:#e0e9f5;margin:4px 0 22px}
.clock{font-size:56px;font-weight:300;letter-spacing:-3px}
.weather{font-size:13px;color:#c6d6e8;margin-top:3px}
.search{margin:25px 0 20px;background:#e8edf5;color:#253244;border-radius:24px;padding:12px 16px;font-size:14px}
.widgets{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 10px;margin-top:auto}
.app-icon{border:0;background:transparent;color:white;display:flex;flex-direction:column;align-items:center;gap:7px;font-size:11px;cursor:pointer;min-width:0}
.glyph{width:54px;height:54px;border-radius:17px;display:grid;place-items:center;font-size:25px;background:#dce7f4;color:#23364b;box-shadow:0 3px 10px #0003}
.dock{display:flex;justify-content:space-around;background:#ffffff22;border-radius:25px;padding:10px 8px;margin-top:20px}
.dock .glyph{width:48px;height:48px}
.nav{height:27px;flex:none;display:grid;place-items:center;background:#17202c}
.nav:after{content:"";width:108px;height:4px;border-radius:5px;background:#e6eaf0}
.panel{position:absolute;inset:0;background:#f0f3f8;color:#182333;display:none;flex-direction:column;z-index:3}
.panel.show{display:flex}
.appbar{height:58px;flex:none;display:flex;align-items:center;gap:14px;padding:0 17px;background:#e2e8f0;font-size:18px;font-weight:600}
.back{border:0;background:transparent;font-size:24px;color:#25364a;cursor:pointer}
.appbody{padding:18px;overflow:auto;flex:1}
.tile{background:white;border-radius:17px;padding:16px;margin-bottom:12px;box-shadow:0 2px 8px #1b2d4210}
.tile h3{margin:0 0 8px;font-size:15px}
.tile p{margin:0;color:#536174;font-size:13px;line-height:1.5}
button{font:inherit}
.action{border:0;border-radius:12px;background:#315f91;color:white;padding:10px 14px;cursor:pointer}
.secondary{background:#dce6f1;color:#24364b}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
input,textarea{width:100%;padding:12px;border:1px solid #c7d0dc;border-radius:11px;background:#fff;color:#172333;font:inherit;margin:6px 0 12px}
textarea{min-height:210px;resize:vertical}
.keypad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}
.key{border:0;border-radius:14px;padding:17px 4px;background:#dce5ef;color:#1d2b3d;font-size:18px;cursor:pointer}
.result{text-align:right;font-size:32px;min-height:52px;overflow-wrap:anywhere;padding:8px}
.drawer{position:absolute;inset:0;background:#eaf0f7;color:#1d2b3d;display:none;z-index:4;padding:22px 16px}
.drawer.show{display:block}
.drawer h2{margin:8px 0 18px}
.drawergrid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px 8px}
.drawer .app-icon{color:#23364b}
.drawer .glyph{background:#d1dfef}
.quick{position:absolute;inset:0;background:#e7edf5;color:#172333;z-index:5;display:none;padding:24px 18px}
.quick.show{display:block}
.quickgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:22px 0}
.quickbtn{border:0;border-radius:18px;padding:18px;background:#d3e0ef;color:#1d3147;text-align:left;cursor:pointer}
.toast{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);background:#172333;color:white;padding:10px 16px;border-radius:20px;font-size:12px;display:none;z-index:8;white-space:nowrap}
.small{font-size:12px;color:#637185}
</style>
</head>
<body>
<div class="phone">
  <div class="status"><span id="statusTime">9:41</span><span class="status-right">● ◉ ▰</span></div>
  <main class="screen" id="screen">
    <section class="home" id="home">
      <div class="date" id="date"></div>
      <div class="clock" id="clock">9:41</div>
      <div class="weather">Simulated device · All systems ready</div>
      <div class="search" onclick="toast('Search is simulated in this demo.')">⌕ &nbsp; Search apps</div>
      <div class="widgets">
        <button class="app-icon" onclick="openApp('phone')"><span class="glyph">☎</span>Phone</button>
        <button class="app-icon" onclick="openApp('messages')"><span class="glyph">▣</span>Messages</button>
        <button class="app-icon" onclick="openApp('camera')"><span class="glyph">◉</span>Camera</button>
        <button class="app-icon" onclick="openApp('settings')"><span class="glyph">⚙</span>Settings</button>
      </div>
      <div class="dock">
        <button class="app-icon" onclick="openApp('calculator')"><span class="glyph">＋</span></button>
        <button class="app-icon" onclick="openApp('notes')"><span class="glyph">▤</span></button>
        <button class="app-icon" onclick="openApp('files')"><span class="glyph">▰</span></button>
        <button class="app-icon" onclick="showDrawer()"><span class="glyph">⠿</span></button>
      </div>
    </section>
    <section class="panel" id="appPanel">
      <header class="appbar"><button class="back" onclick="goHome()">‹</button><span id="appTitle">App</span></header>
      <div class="appbody" id="appBody"></div>
    </section>
    <section class="drawer" id="drawer">
      <button class="action secondary" onclick="hideDrawer()">← Back</button>
      <h2>All apps</h2>
      <div class="drawergrid" id="drawerGrid"></div>
    </section>
    <section class="quick" id="quick">
      <button class="action secondary" onclick="hideQuick()">Close</button>
      <h2>Quick settings</h2>
      <p class="small">Tap a tile to toggle its simulated state.</p>
      <div class="quickgrid">
        <button class="quickbtn" onclick="toggleTile(this)">◉ &nbsp; Wi-Fi<br><b>On</b></button>
        <button class="quickbtn" onclick="toggleTile(this)">◈ &nbsp; Bluetooth<br><b>On</b></button>
        <button class="quickbtn" onclick="toggleTile(this)">◐ &nbsp; Do Not Disturb<br><b>Off</b></button>
        <button class="quickbtn" onclick="toggleTile(this)">✈ &nbsp; Airplane mode<br><b>Off</b></button>
      </div>
      <div class="tile"><h3>Device</h3><p>Android Simulator · Virtual device · Demo build</p></div>
    </section>
    <div class="toast" id="toast"></div>
  </main>
  <div class="nav" onclick="goHome()" title="Home"></div>
</div>
<script>
const apps=[
 {id:"settings",name:"Settings",icon:"⚙"},
 {id:"calculator",name:"Calculator",icon:"＋"},
 {id:"notes",name:"Notes",icon:"▤"},
 {id:"files",name:"Files",icon:"▰"},
 {id:"phone",name:"Phone",icon:"☎"},
 {id:"messages",name:"Messages",icon:"▣"},
 {id:"camera",name:"Camera",icon:"◉"},
 {id:"about",name:"About",icon:"ⓘ"}
];
let noteText=localStorage.getItem("gandiAndroidNote")||"";
let calcText="";
let toastTimer;
function updateClock(){
 const d=new Date(),time=d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
 document.getElementById("clock").textContent=time;
 document.getElementById("statusTime").textContent=time;
 document.getElementById("date").textContent=d.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"});
}
updateClock();setInterval(updateClock,1000);
function toast(message){
 const el=document.getElementById("toast");el.textContent=message;el.style.display="block";
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display="none",2100);
}
function showDrawer(){
 document.getElementById("drawerGrid").innerHTML=apps.map(a=>'<button class="app-icon" onclick="openApp(\\''+a.id+'\\')"><span class="glyph">'+a.icon+'</span>'+a.name+'</button>').join("");
 document.getElementById("drawer").classList.add("show");
}
function hideDrawer(){document.getElementById("drawer").classList.remove("show")}
function hideQuick(){document.getElementById("quick").classList.remove("show")}
document.querySelector(".status").addEventListener("click",()=>document.getElementById("quick").classList.toggle("show"));
function toggleTile(el){const b=el.querySelector("b");b.textContent=b.textContent==="On"?"Off":"On";el.style.background=b.textContent==="On"?"#bcd4ef":"#d3e0ef"}
function goHome(){
 document.getElementById("appPanel").classList.remove("show");
 hideDrawer();hideQuick();
}
function openApp(id){
 hideDrawer();hideQuick();
 const app=apps.find(a=>a.id===id);if(!app)return;
 document.getElementById("appTitle").textContent=app.name;
 const body=document.getElementById("appBody");
 const views={
 settings:'<div class="tile"><h3>Network & internet</h3><p>Wi-Fi · Connected to Demo Network</p></div><div class="tile"><h3>Connected devices</h3><p>Bluetooth · Simulated</p></div><div class="tile"><h3>Display</h3><p>Brightness and theme settings are demo controls.</p><input type="range" min="10" max="100" value="80" oninput="toast(\\'Brightness: \\'+this.value+\\'%\\')"></div><div class="tile"><h3>Sound</h3><p>Volume controls are simulated.</p><input type="range" min="0" max="100" value="60"></div><div class="tile"><h3>Privacy</h3><p>No real device permissions or personal data are accessed.</p></div>',
 calculator:'<div class="tile"><div class="result" id="calcResult">0</div><div class="keypad">'+["7","8","9","÷","4","5","6","×","1","2","3","−","C","0",".","+","="].map(k=>'<button class="key" onclick="calcKey(\\''+k+'\\')">'+k+'</button>').join("")+'</div></div>',
 notes:'<div class="tile"><h3>Quick note</h3><p>Notes are saved in this simulator window only.</p><textarea id="noteArea" placeholder="Write something..."></textarea><button class="action" onclick="saveNote()">Save note</button></div>',
 files:'<div class="tile"><h3>Internal storage</h3><p>📁 Documents</p><p>📁 Downloads</p><p>📁 Pictures</p><p>📄 Readme.txt</p></div><div class="tile"><p>This is a demo file list. It does not access your computer files.</p></div>',
 phone:'<div class="tile"><h3>Phone</h3><p>Calling is unavailable in this simulator.</p><input placeholder="Enter a demo phone number"><button class="action" onclick="toast(\\'Calls are not connected.\\')">Call</button></div>',
 messages:'<div class="tile"><h3>Messages</h3><p>No conversations yet.</p><button class="action" onclick="toast(\\'Messaging is simulated.\\')">New message</button></div>',
 camera:'<div class="tile"><h3>Camera</h3><div style="height:220px;border-radius:14px;background:linear-gradient(145deg,#172333,#607b99);display:grid;place-items:center;font-size:48px">◉</div><p style="margin-top:12px">Camera preview is decorative; no camera is accessed.</p><button class="action" onclick="toast(\\'Demo photo captured (not saved).\\')">Capture</button></div>',
 about:'<div class="tile"><h3>Android Simulator</h3><p>Version 1.0 · GandiShell plugin</p><p style="margin-top:12px">A browser-based operating system interface demonstration. This is not an Android build.</p></div><div class="tile"><h3>Device</h3><p>Model: Gandi Virtual Phone</p><p>Android version: Simulated 14</p><p>RAM: Virtual</p></div>'
 };
 body.innerHTML=views[id]||"";
 if(id==="notes")document.getElementById("noteArea").value=noteText;
 if(id==="calculator"){calcText="";document.getElementById("calcResult").textContent="0"}
 document.getElementById("appPanel").classList.add("show");
}
function saveNote(){noteText=document.getElementById("noteArea").value;localStorage.setItem("gandiAndroidNote",noteText);toast("Note saved")}
function calcKey(k){
 const out=document.getElementById("calcResult");
 if(k==="C")calcText="";
 else if(k==="="){
  try{
   const expression=calcText.replace(/÷/g,"/").replace(/×/g,"*").replace(/−/g,"-");
   if(!/^[0-9+*/.() -]+$/.test(expression))throw Error();
   const tokens=expression.match(/(?:\\d+(?:\\.\\d*)?|\\.\\d+|[+*/()-])/g)||[];
   if(tokens.join("")!==expression.replace(/\\s/g,""))throw Error();
   const result=(new Function("return ("+expression+")"))();
   if(!Number.isFinite(result))throw Error();
   calcText=String(Number(result.toPrecision(10)));
  }catch(_){calcText="Error"}
 }else if(calcText==="Error")calcText=k;
 else calcText+=k;
 out.textContent=calcText||"0";
}
</script>
</body>
</html>\`;
  }

  function launch() {
    if (phoneWindow && !phoneWindow.closed) {
      phoneWindow.focus();
      return "Android Simulator is already open.";
    }
    if (typeof window === "undefined" || typeof window.open !== "function") {
      return "This browser does not support opening a simulator window.";
    }
    phoneWindow = window.open("", "GandiShellAndroidSimulator", "popup=yes,width=460,height=900,resizable=yes,scrollbars=no");
    if (!phoneWindow) {
      return "The simulator window was blocked. Allow pop-ups for the Gandi IDE, then run android again.";
    }
    phoneWindow.document.open();
    phoneWindow.document.write(simulatorHTML());
    phoneWindow.document.close();
    phoneWindow.focus();
    return "Android Simulator launched in a new window.";
  }

  function close() {
    if (phoneWindow && !phoneWindow.closed) {
      phoneWindow.close();
      phoneWindow = null;
      return "Android Simulator window closed.";
    }
    phoneWindow = null;
    return "Android Simulator is not open.";
  }

  api.registerCommand("android", "Open the simulated Android phone in a new window", function () {
    return launch();
  });
  api.registerCommand("android-close", "Close the simulated Android phone window", function () {
    return close();
  });
  api.registerCommand("android-home", "Return the simulator to its home screen", function () {
    if (!phoneWindow || phoneWindow.closed) return "Android Simulator is not open.";
    phoneWindow.goHome();
    phoneWindow.focus();
    return "Returned to the Android home screen.";
  });

  api.registerBlock("launchAndroid", {
    blockType: "command",
    text: "launch Android simulator"
  }, function () {
    var result = launch();
    api.print(result, result.indexOf("blocked") >= 0 ? "red" : "green");
  });

  api.registerBlock("closeAndroid", {
    blockType: "command",
    text: "close Android simulator"
  }, function () {
    api.print(close(), "cyan");
  });

  api.registerBlock("androidIsOpen", {
    blockType: "boolean",
    text: "Android simulator is open?"
  }, function () {
    return !!(phoneWindow && !phoneWindow.closed);
  });
})();