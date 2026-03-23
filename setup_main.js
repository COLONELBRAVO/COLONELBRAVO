const fs=require("fs"),path=require("path"),zlib=require("zlib"),{execSync}=require("child_process");
const dir=path.join(require("os").homedir(),"Desktop","PageTurn");
// Read all parts
let d="";
for(let i=1;i<=4;i++){d+=fs.readFileSync(path.join(dir,"part"+i+".txt"),"utf8")}
const j=JSON.parse(zlib.gunzipSync(Buffer.from(d,"base64")).toString("utf8"));
console.log("=== PageTurn Setup ===");
for(const[f,c]of Object.entries(j)){
  const p=path.join(dir,f);
  fs.mkdirSync(path.dirname(p),{recursive:true});
  fs.writeFileSync(p,c,"utf8");
  console.log("  "+f);
}
// Clean up part files
for(let i=1;i<=4;i++){try{fs.unlinkSync(path.join(dir,"part"+i+".txt"))}catch{}}
try{fs.unlinkSync(path.join(dir,"setup.js"))}catch{}
console.log("\nInstalling dependencies (1-2 min)...");
execSync("npm install",{cwd:dir,stdio:"inherit"});
console.log("\n=== DONE! ===\n");
console.log("Now run:");
console.log("  cd "+dir);
console.log("  npx tauri dev\n");
console.log("First run compiles Rust (5-10 min).");
