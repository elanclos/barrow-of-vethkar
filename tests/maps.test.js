// Headless checks for the floor maps.
// Run:  npm i --no-save jsdom && node tests/maps.test.js
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://barrow.test/" });
const w = dom.window, E = (code) => w.eval(code);

let pass = 0, fail = 0;
function ok(cond, name){ if(cond){ pass++; } else { fail++; console.log("FAIL:", name); } }
function eq(a, b, name){ ok(JSON.stringify(a) === JSON.stringify(b), `${name} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

const DUNS = E(`Object.keys(DUNGEONS)`);
eq(DUNS.filter(d => !E(`!!MAP_THEME.${d} && FLOOR_NAMES.${d}.length===3`)), [], "every dungeon has a map theme and three floor names");

// ---- bands ----
eq([0,1,2,3,4,5,6,7,8,9].map(i => E(`floorOf(${i})`)), [0,0,0,0,1,1,1,2,2,2], "rooms 1-4 Surface, 5-7 Depth, 8-10 The Deep");
eq(E(`(()=>{ const m=makeMap("barrow"); return [0,1,2].map(f=>floorRooms(m,f).length); })()`), [4,3,3], "each floor holds its band");
ok(E(`(()=>{ const m=makeMap("reef"); return floorLayout("reef",m,2).chambers.some(c=>c.i===9 && c.feat==="vault"); })()`), "the vault is on The Deep");

// ---- determinism and geometry over many runs ----
let same = true, overlaps = 0, offmap = 0, counted = 0;
for (let run = 0; run < 120; run++) {
  const d = DUNS[run % DUNS.length];
  const r = E(`(()=>{ const m=makeMap("${d}"); return [0,1,2].map(f=>{
    const a=floorLayout("${d}",m,f), b=floorLayout("${d}",JSON.parse(JSON.stringify(m)),f);
    const shapes=a.chambers.concat(a.caves), out={same:JSON.stringify(a)===JSON.stringify(b), over:0, off:0, n:a.chambers.length};
    for(let i=0;i<shapes.length;i++){
      for(const q of shapes[i].pts) if(q[0]<0||q[1]<0||q[0]>FM_SIZE||q[1]>FM_SIZE) out.off++;
      for(let j=i+1;j<shapes.length;j++){
        const A=shapes[i], B=shapes[j];
        if(Math.hypot(A.x-B.x,A.y-B.y) <= reachOf(A)+reachOf(B)) out.over++;
      }
    }
    return out; }); })()`);
  r.forEach(x => { same = same && x.same; overlaps += x.over; offmap += x.off; counted += x.n; });
}
ok(same, "same run, same layout (host and guests agree)");
eq(overlaps, 0, "no two chambers or caves ever touch");
eq(offmap, 0, "nothing is drawn off the map");
ok(counted === 120 * 10, "every room gets a chamber");

// ---- fog: the unexplored give nothing away ----
E(`globalThis.__m = makeMap("chancel"); __m.forEach(r=>r.seen=r.i<=1); __m[2].mob="eel"; __m[2].loot="a silver ring"; __m[3].loot="Rusty key";`);
const svg = E(`floorMapSVG(floorLayout("chancel",__m,0), {at:1, sel:2, title:"t", explored:(i)=>floorExplored(__m[i],1), name:(i)=>__m[i].n})`);
ok(svg.includes(E(`__m[1].n`)), "an explored room is named");
ok(!svg.includes(E(`__m[2].n`)) && !svg.includes(E(`__m[3].n`)), "unexplored rooms are not named");
ok(!/eel|silver ring|Rusty key/i.test(svg), "no monster or loot in the map markup");
ok(svg.includes("Unexplored chamber"), "the next room shows only as unexplored");
ok(!svg.includes(`G.mapSel(3)`), "rooms past the frontier are not drawn at all");

// ---- explored rule, old saves ----
ok(E(`floorExplored({i:5}, 6)`) && !E(`floorExplored({i:7}, 6)`), "pre-map saves: explored up to where the party stands");
ok(E(`floorExplored({i:7, seen:false, searched:true}, 2)`), "a searched room is explored");
ok(!E(`floorExplored({i:3, seen:false}, 6)`), "a skipped room stays unexplored (teleport past it)");

// ---- seen flag rides apply(), on the host ----
E(`S = newWorld(newPC("A","Fighter","Human","Soldier"), "barrow"); S.me=0;`);
ok(E(`S.map[0].seen===true && S.map[1].seen===false`), "a new run has seen only its first room");
E(`apply([{t:"move", to:1}])`);
ok(E(`S.map[1].seen===true`), "moving into a room marks it seen");
E(`apply([{t:"teleport", to:6}])`);
ok(E(`S.map[6].seen===true && S.map[4].seen===false`), "a teleport marks only where it lands");

// ---- a new floor is noticed once ----
E(`S = newWorld(newPC("B","Rogue","Elf","Soldier"), "wake"); S.me=0; G._floorKey=null; G.floorWatch();`);
const steps = [1,2,3,4,5,6,7].map(i => E(`(S.at=${i}, G.floorWatch()!==null)`));
eq(steps, [false,false,false,true,false,false,true], "floor change seen on the move into room 5 and room 8, nowhere else");
ok(E(`!document.getElementById("mapbadge").hidden`), "the Map tab lights up on a new floor");
E(`apply([{t:"teleport", dun:"subway", map:makeMap("subway"), to:7}])`);
ok(E(`G.floorWatch()!==null`), "a teleport into another dungeon redraws the map");

// ---- view ----
E(`G.tab("map")`);
ok(E(`!document.getElementById("mapview").hidden && document.getElementById("log").hidden && !!document.querySelector("#mapview svg.fmap")`), "Map tab shows the map and hides the log");
ok(E(`document.getElementById("mapbadge").hidden`), "opening the map clears the badge");
ok(E(`document.querySelectorAll("#mapview .frow").length===3`), "the panel lists this floor's rooms");
E(`G.tab("adv")`);
ok(E(`!document.getElementById("log").hidden && document.getElementById("mapview").hidden`), "Adventure tab restores the log");

console.log(`maps: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
