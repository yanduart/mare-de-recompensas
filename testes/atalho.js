// Windows Script Host. A pasta do jogo pode mudar sem deslocar o perfil do navegador.
var arquivos = new ActiveXObject("Scripting.FileSystemObject");
var sistema = new ActiveXObject("WScript.Shell");
var raiz = arquivos.GetParentFolderName(arquivos.GetParentFolderName(WScript.ScriptFullName));
var arquivo = arquivos.BuildPath(raiz, "Mar\u00e9 de Recompensas.lnk");
var pagina = arquivos.BuildPath(raiz, "index.html");
var icone = arquivos.BuildPath(raiz, "icones\\mare.ico") + ",0";

function localizar(atual) {
  if (/(^|\\)(chrome|msedge)\.exe$/i.test(atual) && arquivos.FileExists(atual)) return atual;
  var opcoes = ["Google\\Chrome\\Application\\chrome.exe", "Microsoft\\Edge\\Application\\msedge.exe"];
  var pastas = ["%ProgramFiles%", "%ProgramFiles(x86)%", "%LOCALAPPDATA%"];
  for (var i = 0; i < opcoes.length; i++) {
    for (var j = 0; j < pastas.length; j++) {
      var caminho = arquivos.BuildPath(sistema.ExpandEnvironmentStrings(pastas[j]), opcoes[i]);
      if (arquivos.FileExists(caminho)) return caminho;
    }
  }
  return "";
}

function pythonw(atual) {
  if (/\\pythonw\.exe$/i.test(atual) && arquivos.FileExists(atual)) return atual;
  var pastas = sistema.ExpandEnvironmentStrings("%PATH%").split(";");
  for (var i = 0; i < pastas.length; i++) {
    var pasta = pastas[i].replace(/"/g, "");
    if (!/^[a-z]:\\/i.test(pasta) || /\\WindowsApps(\\|$)/i.test(pasta)) continue;
    var caminho = arquivos.BuildPath(pasta, "pythonw.exe");
    if (arquivos.FileExists(caminho)) return caminho;
  }
  // O instalador do Python pode registrar o programa sem o incluir no PATH.
  for (var versao = 15; versao >= 9; versao--) {
    var chave = "\\Software\\Python\\PythonCore\\3." + versao + "\\InstallPath\\";
    var origens = ["HKCU", "HKLM"];
    for (var n = 0; n < origens.length; n++) {
      try {
        caminho = arquivos.BuildPath(sistema.RegRead(origens[n] + chave), "pythonw.exe");
        if (arquivos.FileExists(caminho)) return caminho;
      } catch (e) { /* Essa versao nao esta registrada. */ }
    }
  }
  return "";
}

var atalho = sistema.CreateShortcut(arquivo);
var navegador = localizar(atalho.TargetPath);
if (!navegador || !arquivos.FileExists(pagina)) {
  WScript.Echo("Confira index.html e a disponibilidade do Chrome ou Edge. Atalho preservado.");
  WScript.Quit(1);
}
var script = arquivos.BuildPath(raiz, "jogar.py");
var programa = arquivos.FileExists(script) ? pythonw(atalho.TargetPath) : "";
var argumentos;
if (programa) {
  argumentos = '-I -B "' + script + '"';
} else {
  WScript.Echo("Sem Python. O progresso ficara somente no navegador.");
  programa = navegador;
  var destino = "file:///" + encodeURI(pagina.replace(/\\/g, "/")).replace(/#/g, "%23");
  var perfil = sistema.ExpandEnvironmentStrings("%LOCALAPPDATA%\\MareDeRecompensas\\") +
    (/msedge\.exe$/i.test(navegador) ? "Edge" : "Chrome");
  argumentos = '--app="' + destino + '" --user-data-dir="' + perfil + '"' +
    " --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required";
}

if (atalho.TargetPath !== programa || atalho.Arguments !== argumentos ||
    atalho.WorkingDirectory !== raiz || atalho.IconLocation !== icone) {
  atalho.TargetPath = programa;
  atalho.Arguments = argumentos;
  atalho.WorkingDirectory = raiz;
  atalho.IconLocation = icone;
  atalho.Save();
  WScript.Echo("Atalho atualizado para a pasta atual do jogo.");
}
