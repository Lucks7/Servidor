/* Depois do "cap sync": trava o app na horizontal e em tela cheia (Android e iOS) */
const fs = require('fs'), path = require('path');
const man = path.join(__dirname, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(man)) {
  let x = fs.readFileSync(man, 'utf8');
  if (!/screenOrientation/.test(x)) x = x.replace(/<activity(\s)/, '<activity android:screenOrientation="sensorLandscape"$1');
  if (!/keepScreenOn|android:hardwareAccelerated/.test(x)) x = x.replace(/<application(\s)/, '<application android:hardwareAccelerated="true"$1');
  fs.writeFileSync(man, x); console.log('  ✔ Android: tela deitada');
}
const plist = path.join(__dirname, 'ios', 'App', 'App', 'Info.plist');
if (fs.existsSync(plist)) {
  let x = fs.readFileSync(plist, 'utf8');
  const orient = '<array>\n\t\t<string>UIInterfaceOrientationLandscapeLeft</string>\n\t\t<string>UIInterfaceOrientationLandscapeRight</string>\n\t</array>';
  x = x.replace(/(<key>UISupportedInterfaceOrientations<\/key>\s*)<array>[\s\S]*?<\/array>/, `$1${orient}`);
  x = x.replace(/(<key>UISupportedInterfaceOrientations~ipad<\/key>\s*)<array>[\s\S]*?<\/array>/, `$1${orient}`);
  if (!/UIStatusBarHidden/.test(x)) x = x.replace(/<dict>/, '<dict>\n\t<key>UIStatusBarHidden</key>\n\t<true/>\n\t<key>UIViewControllerBasedStatusBarAppearance</key>\n\t<false/>\n\t<key>UIRequiresFullScreen</key>\n\t<true/>');
  fs.writeFileSync(plist, x); console.log('  ✔ iOS: tela deitada e sem barra de status');
}
