(function(root){
'use strict';
const G=root.Game,W=root.World,copy=v=>JSON.parse(JSON.stringify(v));
const hash=t=>[...t].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17);
const key=s=>[s.year,s.phase,s.history.length,s.team,s.league].join(':');
function pool(s){let rows=W.teams[s.league];if(['A','AA','AAA'].includes(s.league))rows=W.teams.MLB.map(t=>t.affiliates[s.league]);
 if(s.league==='HS'){const names=[s.team,...Object.values(W.schools).flat()].filter((n,i,a)=>a.indexOf(n)===i).slice(0,8);rows=names.map(name=>({id:name,name}));}
 rows=(rows||[]).map(t=>({id:String(t.id),name:t.name}));if(!rows.some(t=>t.name===s.team))rows.unshift({id:s.team,name:s.team});if(rows.length%2)rows.pop();return rows;}
function begin(s){if(s.teamSeason?.key===key(s))return s.teamSeason;const start=s.scheduleGame??(s.week-1)*12,teams=pool(s).map(t=>({...t,w:0,l:0,rf:0,ra:0,strength:45+hash(t.name+s.year)%31+(root.Stove?.teamBoost(s,t.name)||0)}));
 return s.teamSeason={key:key(s),team:s.team,league:s.league,year:s.year,start,round:0,target:s.phase==='winter'?48:144,teams,latest:null};}
function table(t){return [...t.teams].sort((a,b)=>b.w-a.w||(b.rf-b.ra)-(a.rf-a.ra)||a.name.localeCompare(b.name,'ko'));}
function fixtures(n,round){const order=Array.from({length:n},(_,i)=>i);for(let r=0;r<round%(n-1);r++)order.splice(1,0,order.pop());return Array.from({length:n/2},(_,i)=>[order[i],order[n-1-i]]);}
function score(a,b,line,pitcher,rand){let probability=Math.max(.15,Math.min(.85,.5+(a.strength-b.strength)*.009));if(line?.g)probability+=pitcher?(line.outs/3-line.er*1.4)*.018:(line.h+line.hr*2+line.bb*.4-line.k*.2)*.025;
 const win=line?.w||line?.sv?true:line?.l?false:rand()<probability;let own=Math.floor(rand()*6),opp=Math.floor(rand()*6);if(line?.g){if(pitcher)opp=Math.max(opp,line.er);else own=Math.max(own,line.rbi);}
 if(win)own=Math.max(own,opp+1);else opp=Math.max(opp,own+1);return {own,opp,win};}
function cutoff(t){return t.teams.length===4?2:4;}
function snapshot(s){const t=begin(s),rows=table(t),i=rows.findIndex(r=>r.name===t.team),own=rows[i],cut=cutoff(t),left=t.target-t.start-t.round,edge=rows[cut-1],outside=rows[cut];return {rank:i+1,w:own.w,l:own.l,games:t.round,cutoff:cut,remaining:left,clinched:own.w>(outside?.w??Infinity)+left,eliminated:own.w+left<edge.w,latest:t.latest};}
function play(s,line,rand){const t=begin(s);for(const [a,b]of fixtures(t.teams.length,t.round)){let first=t.teams[a],second=t.teams[b];const own=first.name===s.team||second.name===s.team;if(second.name===s.team)[first,second]=[second,first];const r=score(first,second,own?line:null,G.isPitcher(s),rand);first.w+=+r.win;first.l+=+!r.win;second.w+=+!r.win;second.l+=+r.win;first.rf+=r.own;first.ra+=r.opp;second.rf+=r.opp;second.ra+=r.own;if(own)t.latest={opponent:second.name,own:r.own,opponentScore:r.opp,win:r.win};}t.round++;return snapshot(s);}
function finish(s,rand){const t=begin(s),rows=table(t),rank=rows.findIndex(r=>r.name===s.team)+1,cut=cutoff(t),personal=G.empty(),series=[],frames=[],ps=copy(s);let day=0;
 if(ps.pitcher)delete ps.pitcher.usage;
 function duel(a,b,label,best){let aw=0,bw=0,number=0;const games=[];while(Math.max(aw,bw)<Math.ceil(best/2)){number++;day++;let first=a,second=b,line=null;const involved=a.name===s.team||b.name===s.team;
 if(b.name===s.team)[first,second]=[b,a];
 if(involved){ps.scheduleGame=day;const selected=!ps.injury&&(G.isPitcher(ps)?root.Pitching.select(ps,rand):rand()<root.Competition.batterChance(ps));line=selected?(G.isPitcher(ps)?root.Pitching.line(ps,W.leagues[s.league].level,rand):root.Technique.batting(ps,W.leagues[s.league].level,1,rand)):G.empty();for(const k of Object.keys(personal))personal[k]+=line[k];}
 const r=score(first,second,line,G.isPitcher(s),rand),winner=r.win?first:second;if(winner.name===a.name)aw++;else bw++;if(involved){const g={label,game:number,opponent:second.name,own:r.own,opponentScore:r.opp,win:r.win,seriesOwn:a.name===s.team?aw:bw,seriesOpponent:a.name===s.team?bw:aw,record:{...personal}};games.push(g);frames.push(g);}}
 const winner=aw>bw?a:b;if(a.name===s.team||b.name===s.team)series.push({label,opponent:(a.name===s.team?b:a).name,w:a.name===s.team?aw:bw,l:a.name===s.team?bw:aw,won:winner.name===s.team,games});day+=2;return winner;}
 let champion;if(cut===4){const a=duel(rows[0],rows[3],'준결승',5),b=duel(rows[1],rows[2],'준결승',5);champion=duel(a,b,'챔피언 결정전',7);}else champion=duel(rows[0],rows[1],'챔피언 결정전',7);
 return {year:s.year,league:s.league,team:s.team,rank,w:rows[rank-1].w,l:rows[rank-1].l,trackedGames:t.round,start:t.start,scheduledGames:t.target,cutoff:cut,standings:copy(rows),qualified:rank<=cut,champion:champion.name,playerChampion:champion.name===s.team,postseason:{series,frames,personal}};}
const integer=n=>Number.isSafeInteger(n)&&n>=0;
function validTable(rows,round){return Array.isArray(rows)&&rows.length>=4&&rows.length<=32&&rows.length%2===0&&new Set(rows.map(t=>t.name)).size===rows.length&&rows.every(t=>typeof t.name==='string'&&t.name.length<140&&['w','l','rf','ra'].every(k=>integer(t[k]))&&t.w+t.l===round&&Number.isFinite(t.strength)&&t.strength>=0&&t.strength<=100)&&rows.reduce((n,t)=>n+t.w-t.l,0)===0&&rows.reduce((n,t)=>n+t.rf-t.ra,0)===0;}
const text=v=>typeof v==='string'&&v.length>0&&v.length<140;
const lineValid=r=>r&&Object.keys(G.empty()).every(k=>integer(r[k]))&&r.h<=r.ab&&r.hr<=r.h&&r.errors<=r.chances&&r.w+r.l<=r.g&&r.gs<=r.g&&r.gf<=r.g&&r.sv+r.hld<=r.g&&r.sv<=r.gf;
const gameValid=g=>g&&['준결승','챔피언 결정전'].includes(g.label)&&integer(g.game)&&g.game>=1&&g.game<=7&&text(g.opponent)&&integer(g.own)&&integer(g.opponentScore)&&g.own!==g.opponentScore&&typeof g.win==='boolean'&&g.win===(g.own>g.opponentScore)&&integer(g.seriesOwn)&&g.seriesOwn<=4&&integer(g.seriesOpponent)&&g.seriesOpponent<=4&&lineValid(g.record);
function resultValid(r,h){if(!r||r.team!==h.team||r.league!==h.league||r.year!==h.year||!integer(r.trackedGames)||!integer(r.start)||![48,144].includes(r.scheduledGames)||r.start+r.trackedGames!==r.scheduledGames||!validTable(r.standings,r.trackedGames)||!integer(r.rank)||r.rank<1||r.rank>r.standings.length||r.standings[r.rank-1].name!==h.team||r.w!==r.standings[r.rank-1].w||r.l!==r.standings[r.rank-1].l||r.cutoff!==(r.standings.length===4?2:4)||r.qualified!==(r.rank<=r.cutoff)||r.playerChampion!==(r.champion===h.team)||!r.standings.slice(0,r.cutoff).some(t=>t.name===r.champion))return false;
 const p=r.postseason;return !!p&&Array.isArray(p.frames)&&p.frames.length<=12&&p.frames.every(gameValid)&&Array.isArray(p.series)&&p.series.length<=2&&lineValid(p.personal)&&p.series.every(a=>a&&text(a.opponent)&&['준결승','챔피언 결정전'].includes(a.label)&&integer(a.w)&&integer(a.l)&&Math.max(a.w,a.l)===(a.label==='준결승'?3:4)&&a.won===(a.w>a.l)&&Array.isArray(a.games)&&a.games.length===a.w+a.l&&a.games.every(gameValid))&&p.frames.length===p.series.reduce((n,a)=>n+a.games.length,0)&&r.qualified===(p.series.length>0)&&(!p.frames.length||Object.keys(G.empty()).every(k=>p.frames.at(-1).record[k]===p.personal[k]));
}
function valid(s){const t=s.teamSeason;if(t&&!(typeof t.key==='string'&&t.key.length<250&&integer(t.start)&&integer(t.round)&&[48,144].includes(t.target)&&t.start+t.round<=t.target&&validTable(t.teams,t.round)&&t.teams.some(r=>r.name===t.team)))return false;
 return !s.history||s.history.every(h=>h.teamResult===undefined||resultValid(h.teamResult,h));}
const simulateBefore=G.simulateSeason;G.simulateSeason=(s,...args)=>{const report=simulateBefore(s,...args),h=s.history.at(-1);if(h?.year===report.year&&h.team===report.team&&h.teamResult)report.teamResult=copy(h.teamResult);return report;};
const validBefore=G.valid;G.valid=s=>validBefore(s)&&valid(s);
root.TeamRace={begin,table,fixtures,score,cutoff,snapshot,play,finish,valid};if(typeof module!=='undefined')module.exports=root.TeamRace;
})(globalThis);
