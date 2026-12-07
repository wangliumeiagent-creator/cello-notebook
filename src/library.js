(function(root){
'use strict';
const fingering={D3:{string:'D',finger:0},E3:{string:'D',finger:1},'F#3':{string:'D',finger:3},G3:{string:'D',finger:4},A3:{string:'A',finger:0},B3:{string:'A',finger:1},'C#4':{string:'A',finger:3},D4:{string:'A',finger:4}};
const note=(pitch,beats,extra={})=>({pitch,beats,...(pitch?fingering[pitch]:{}),...extra});
const eighths=s=>s.split(' ').map(p=>note(p,.5));
const wind={
 id:'song-of-the-wind',title:'风之歌',english:'Song of the Wind',kind:'曲目',meter:[2,4],key:'D',fifths:2,tempo:60,tempoLabel:'Moderato',repeat:true,
 description:'铃木第一册 · 第一把位 · D / A 弦',source:'你提供的铃木大提琴教材修订版，第 7 页（PDF 第 17 页）。',
 focus:'八分音符、跨弦跳进与一拍休止',dynamic:'mf',
 bars:[
 eighths('D3 E3 F#3 G3'),eighths('A3 A3 A3 A3'),eighths('B3 G3 D4 B3'),[note('A3',1),note(null,1)],
 eighths('B3 G3 D4 B3'),[note('A3',1),note(null,1)],eighths('A3 G3 G3 G3'),eighths('G3 F#3 F#3 F#3'),
 eighths('F#3 E3 E3 E3'),[note('D3',.5),note('F#3',.5),note('A3',1,{breath:true})],
 eighths('A3 G3 G3 G3'),eighths('G3 F#3 F#3 F#3'),eighths('F#3 E3 E3 E3'),[note('D3',1),note(null,1)]
 ],
 sections:[{label:'起句',from:1,to:2},{label:'跳进与休止',from:3,to:6},{label:'下行乐句',from:7,to:10},{label:'收尾',from:11,to:14}],
 theory:[
 {title:'2/4 拍：每小节两拍',body:'以四分音符为一拍，每小节数 1、2。八分音符占半拍，可读作“1 和 2 和”。这首原曲保持 2/4 拍，不改成 4/4。',task:'先只拍第 1–2 小节：每小节四个均匀的半拍。'},
 {title:'D 大调：F 与 C 都升高半音',body:'调号的两个升号分别作用于 F 和 C。本曲实际使用 F♯，没有出现 C♯；D 大调音阶练习中会遇到 C♯。音名表示音高，指法数字表示手指。',task:'打开音名提示，找出所有 F♯，再关闭提示读一遍。'},
 {title:'休止、反复与换气',body:'第 4、6、14 小节的四分休止符各占一拍。末尾的反复记号要求从曲首再演奏一次。第 10 小节后有换气记号：它提示乐句呼吸，没有固定的额外拍数。参考播放按谱面时值进行，不额外加拍。',task:'循环第 3–6 小节，数满休止拍；完整播放时打开“按谱反复”。'}
 ],
 practiceTips:[
 '第 3、5 小节：B3（A 弦 1 指）→ G3（D 弦 4 指）→ D4（A 弦 4 指）→ B3（A 弦 1 指）。先慢速读音名，再按老师教过的动作换弦。',
 '教材在第 3、5 小节标注“1 指保持按弦”。这是左手保持动作，不是延长该音的时值。',
 '本页弓法开关显示教材明确标出的下弓和保持按弦提示，不替老师补写其余弓法。数字答案补全了本练习选定的第一把位指法。'
 ]
};
[0,4,6,10].forEach(i=>wind.bars[i][0].bow='down');
wind.bars[2][0].hold='1 指保持按弦';wind.bars[4][0].hold='1 指保持按弦';
const scale=['D3','E3','F#3','G3','A3','B3','C#4','D4'];
const makeScale=(id,title,notes,duration)=>({id,title,english:'D major · one octave',kind:'音阶',meter:[4,4],key:'D',fifths:2,tempo:60,repeat:false,description:'第一把位 · D 弦 0–1–3–4 / A 弦 0–1–3–4',source:'原创配套练习。',focus:'认识 D 大调的一八度音列',bars:Array.from({length:4},(_,i)=>notes.slice(i*4/duration,(i+1)*4/duration).map(p=>note(p,duration))),sections:[],theory:[{title:'相同指法，不同音名',body:'D 弦上的 D、E、F♯、G 和 A 弦上的 A、B、C♯、D 都使用 0–1–3–4 指。0 表示空弦；3 和 4 指之间在音阶中相差半音。',task:'先用音名读一遍，再单独说弦名与指法。'},{title:'简谱中的高音点',body:'本页简谱以 D3 为不带点的 1，上方八度 D4 为上加点的 1。数字后的横线延长一拍；数字下方短线表示半拍。',task:'对照 D3 和 D4，它们都是 D，但相差一个八度。'}],practiceTips:['不换把、不伸张；先用已学的手型与运弓方式练习。','20 拍/分钟时每拍 3 秒，二分音符持续 6 秒；可以先用于离琴读谱与听音。']});
const lessons=[wind,makeScale('d-major-up','D 大调 · 上行',scale,2),makeScale('d-major-down','D 大调 · 下行',[...scale].reverse(),2),makeScale('d-major-return','D 大调 · 上行与返回',[...scale,...scale.slice(0,-1).reverse(),null],1)];
const parse=s=>s.split('|').map(b=>b.trim().split(/\s+/).map(t=>{const [p,d='1']=t.split(':');return note(p==='-'?null:p,Number(d));}));
const song=(id,title,english,page,melody,extra={})=>({id,title,english,kind:'曲目',meter:[4,4],key:'D',fifths:2,tempo:60,tempoLabel:'Moderato',repeat:false,dynamic:'mf',description:'铃木第一册 · 第一把位 · D / A 弦',source:`按你使用的教材印刷第 ${page} 页（PDF 第 ${page+10} 页）核对；网页重新排版。`,focus:'稳定拍感与独立读谱',bars:parse(melody),sections:[],theory:[{title:'先把一拍分均匀',body:'四分音符一拍，二分音符两拍，八分音符半拍。先数拍，再把音高放进节奏。',task:'选两小节，只拍节奏；再开音名辅助核对。'},{title:'第一把位的两个琴弦',body:'D 弦 D–E–F♯–G，A 弦 A–B–C♯–D，指法都为 0–1–3–4。调号中的升号适用于整曲相应音名。',task:'找出换弦位置，在纸谱上做自己的提醒。'}],practiceTips:['先选 2–4 小节，以能稳定读谱的速度练习。','辅助指法补全为第一把位选择；教材弓法只显示已录入的明确标记，实际运弓听从老师指导。'],...extra});
const twinkle=song('twinkle-theme','小星星 · 主题','Twinkle, Twinkle, Little Star',5,'D3 D3 A3 A3 | B3 B3 A3:2 | G3 G3 F#3 F#3 | E3 E3 D3:2 | A3 A3 G3 G3 | F#3 F#3 E3:2 | A3 A3 G3 G3 | F#3 F#3 E3:2 | D3 D3 A3 A3 | B3 B3 A3:2 | G3 G3 F#3 F#3 | E3 E3 D3:2',{dynamic:'f',tempoLabel:'marcato',focus:'四分与二分音符，短音与保持音'});
twinkle.bars.flat().forEach(e=>e.articulation=e.beats===2?'tenuto':'staccato');
[[0,0,'down'],[0,1,'up'],[2,0,'up'],[4,0,'down'],[6,0,'up']].forEach(([b,n,bow])=>twinkle.bars[b][n].bow=bow);
twinkle.theory.push({title:'点与短横线是奏法',body:'音符上方的小点表示短奏，短横线表示保持音。它们不改变音符占用的拍数。参考播放用较短发音示意短奏，不能替代老师示范。',task:'比较四分音符上的点和二分音符上的横线。'});
const pairs=[['D3','A3'],['B3','A3'],['G3','F#3'],['E3','D3'],['A3','G3'],['F#3','E3'],['A3','G3'],['F#3','E3'],['D3','A3'],['B3','A3'],['G3','F#3'],['E3','D3']];
const patterns={A:[.25,.25,.25,.25,.5,.5],B:[.5,.5,-.5,.5],C:[.5,.25,.25,.5,.25,.25],D:Array(8).fill(.25)};
const variations=Object.entries(patterns).map(([letter,pattern])=>{const l=song('twinkle-'+letter.toLowerCase(),'小星星 · 变奏 '+letter,'Twinkle · Variation '+letter,letter==='A'?4:5,'D3:4',{systemBars:2,dynamic:null,tempoLabel:'练习速度',focus:letter==='B'?'八分休止符也占半拍':'十六分音符与均匀细分',source:letter==='A'?'教材印刷第 4 页（PDF 第 14 页），完整变奏 A。':'教材印刷第 5 页（PDF 第 15 页）；依该页变奏 '+letter+' 的节奏型和主题音列展开全曲（原页后续以 etc. 省略）。'});l.bars=pairs.map(pair=>pair.flatMap(p=>pattern.map(d=>note(d<0?null:p,Math.abs(d),{...(d===.5?{articulation:'staccato'}:{})}))));l.theory=[{title:'同一旋律，更细的节奏',body:letter==='B'?'每两拍：半拍音、半拍音、半拍休止、半拍音。休止时继续数拍。':'十六分音符占四分之一拍，每拍均分四份。双层符杠表示十六分音符，单层表示八分音符。',task:'先在一个音上拍出两拍节奏型，再换到下一个音。'},...twinkle.theory.slice(1,2)];l.practiceTips.unshift('变奏由老师安排进度；可以先练主题，再逐个学习节奏型。');if(letter==='B'){for(let b=0;b<2;b++){let n=0;l.bars[b].forEach(e=>{if(e.pitch)e.bow=n++%2?'up':'down';});}}return l;});
const row=song('lightly-row','轻舟荡漾','Lightly Row',6,'A3 F#3 F#3:2 | G3 E3 E3:2 | D3 E3 F#3 G3 | A3 A3 A3:2 | A3 F#3 F#3 F#3 | G3 E3 E3 E3 | D3 F#3 A3 A3 | F#3 F#3 F#3:2 | E3 E3 E3 E3 | E3 F#3 G3:2 | F#3 F#3 F#3 F#3 | F#3 G3 A3:2 | A3 F#3 F#3 F#3 | G3 E3 E3 E3 | D3 F#3 A3 A3 | F#3 F#3 F#3:2');
[[0,'down'],[4,'up'],[8,'down']].forEach(([b,bow])=>row.bars[b][0].bow=bow);
[[6,1],[7,0],[9,1],[10,0],[14,1],[15,0]].forEach(([b,n])=>row.bars[b][n].hold='3 指保持按弦');
const rhody=song('go-tell-aunt-rhody','告诉罗娣阿姨','Go Tell Aunt Rhody',7,'F#3 F#3:.5 E3:.5 D3 D3 | E3 E3 F#3:.5 E3:.5 D3 | A3 A3:.5 G3:.5 F#3 F#3 | E3:.5 D3:.5 E3:.5 F#3:.5 D3:2 | F#3 F#3:.5 G3:.5 A3 A3 | B3 B3 A3:.5 G3:.5 F#3 | F#3 F#3:.5 G3:.5 A3 A3 | B3 B3 A3:2 | F#3 F#3:.5 E3:.5 D3 D3 | E3 E3 F#3:.5 E3:.5 D3 | A3 A3:.5 G3:.5 F#3 F#3 | E3:.5 D3:.5 E3:.5 F#3:.5 D3:2');
rhody.bars[0][0].bow='down';
const children=song('o-come-little-children','快来，小伙伴','O Come, Little Children',8,'A3:.5 | A3 F#3:.5 A3:.5 | A3 F#3:.5 A3:.5 | G3 E3:.5 E3:.5 | F#3 -:.5 A3:.5 | A3 F#3:.5 A3:.5 | A3 F#3:.5 A3:.5 | G3 E3:.5 E3:.5 | F#3 -:.5 F#3:.5 | E3 E3:.5 E3:.5 | G3 G3:.5 G3:.5 | F#3 F#3:.5 F#3:.5 | B3 -:.5 B3:.5 | A3 A3:.5 A3:.5 | D4 A3:.5 F#3:.5 | G3 E3:.5 E3:.5 | D3:1.5',{meter:[2,4],pickup:.5,repeat:true,tempoLabel:'Andante',focus:'半拍弱起、八分休止和附点四分音符',description:'你说的“哦来吧伙伴” · 教材题名《快来，小伙伴》 · 第一把位'});
[[0,0,'up'],[1,0,'down'],[4,2,'up'],[5,0,'down'],[8,2,'up'],[9,0,'down'],[12,0,'up'],[12,2,'up'],[13,0,'down']].forEach(([b,n,bow])=>children.bars[b][n].bow=bow);
[0,1,2,4,5,6].forEach(b=>children.bars[b][0].hold='3 指保持按弦');
children.bars[9][1].expression='cresc.';children.bars[14][0].expression='f';children.bars[15][0].expression='dim.';
children.theory=[{title:'弱起不是漏拍',body:'开头 A 是半拍弱起，位于第 2 拍的后半拍。末小节为附点四分音符，共一拍半；首尾合起来正好两拍。网页把开头标为“弱起”，后续按 1–16 编号。预备拍数 1、2 后，在“2 和”进入。',task:'打开预备拍，听清 A 在第二拍后半拍进入，下一音落在强拍。'},{title:'附点与休止',body:'附点把原音符延长一半：四分音符一拍，加点后是一拍半。八分休止符是半拍。渐强 cresc. 和渐弱 dim. 提示力度变化，参考音只核对音高时值，不模拟力度变化。',task:'数末尾 D 的“一、和、二”，在“二和”接反复的弱起 A。'}];
const maySong=song('may-song','五月之歌','May Song',9,'D3:1.5 F#3:.5 A3 D4 | B3 D4:.5 B3:.5 A3:2 | G3:1.5 A3:.5 F#3 D3 | E3:2 D3:2 | A3 A3 G3 F#3 | F#3 A3:.5 F#3:.5 E3:2 | A3 A3 G3 F#3 | F#3 A3:.5 F#3:.5 E3:2 | D3:1.5 F#3:.5 A3 D4 | B3 D4:.5 B3:.5 A3:2 | G3:1.5 A3:.5 F#3 D3 | E3:2 D3:2',{tempo:80,tempoLabel:'Allegro moderato',repeat:true,dynamic:'f',focus:'附点节奏、D/A 弦跨弦与强弱对比',description:'铃木第一册 · D 大调 · 第一把位 · D / A 弦 · 教材第 9 页',sections:[{label:'主题起句',from:1,to:4},{label:'中段对比',from:5,to:8},{label:'主题再现',from:9,to:12}],theory:[{title:'附点四分音符先数满',body:'第 1、3、9、11 小节开头的附点四分音符占一拍半，随后八分音符占半拍；合起来正好两拍。不要把第一个音缩短。',task:'先拍“1 和 2”，在“2”进入后面的八分音符。'},{title:'D、A 弦的跨弦准备',body:'旋律在 D 弦与 A 弦之间转换。先看清弦号与指法，再让右臂提前准备下一根弦；不要靠突然加速换弦。',task:'循环第 1–2 小节，先慢速练 D3–F♯3–A3–D4 的上行。'},{title:'强弱与第二遍收束',body:'教材从 f 开始，第 5 小节转为 mf，第 7 小节转为 p，第 9 小节回到 f。第二遍结尾有 poco rit.，网页保持稳定拍点作为核对参考。',task:'先用 60 拍练完整一遍，再在老师指导下加入力度和末尾渐慢。'}],practiceTips:['先以 40 或 60 拍分段读谱；“Allegro moderato”不表示一开始就要快速拉。','第 1 小节教材标出下弓与上弓，其他弓向请按课堂要求处理。','末尾按教材反复；第二遍结尾标有 poco rit.，以老师的速度安排为准。']});
maySong.bars[0][0].bow='down';maySong.bars[0][1].bow='up';maySong.bars[4][0].expression='mf';maySong.bars[6][0].expression='p';maySong.bars[8][0].expression='f';maySong.bars[11][0].expression='poco rit.（第二遍）';
const allegro=song('allegro','快板','Allegro',9,'D4 D4 A3 A3 | B3:.5 C#4:.5 D4:.5 B3:.5 A3 A3 | G3 G3 F#3 F#3 | E3:.5 D3:.5 E3:.5 F#3:.5 D3:2 | D4 D4 A3 A3 | B3:.5 C#4:.5 D4:.5 B3:.5 A3 A3 | G3 G3 F#3 F#3 | E3:.5 D3:.5 E3:.5 F#3:.5 D3:2 | B3 B3 A3 D3 | B3 B3 A3 D3 | B3 C#4 D4 B3 | A3 F#3 E3:2 | D4 D4 A3 A3 | B3:.5 C#4:.5 D4:.5 B3:.5 A3 A3 | G3 G3 F#3 F#3 | E3:.5 D3:.5 E3:.5 F#3:.5 D3:2',{tempo:120,tempoLabel:'Allegro',focus:'短弓与八分音符',description:'铃木第一册 · 教材第 9 页 · 第一把位',practiceTips:['先慢练，再逐渐加快；短横线是短奏提示，不增加拍数。','谱面指法按教材数字录入；其余指法为编辑参考。']});
allegro.bars[0][0].bow='down';allegro.bars[8][0].bow='down';allegro.bars[12][0].bow='down';
const perpetualD=song('perpetual-motion-d','D 大调无穷动','Perpetual Motion in D Major',10,'D3:.5 E3:.5 F#3:.5 F#3:.5 E3:.5 F#3:.5 G3:.5 G3:.5 | F#3:.5 G3:.5 A3:.5 F#3:.5 G3:.5 E3:.5 A3:.5 A3:.5 | D3:.5 E3:.5 F#3:.5 F#3:.5 E3:.5 F#3:.5 G3:.5 G3:.5 | F#3:.5 G3:.5 A3:.5 F#3:.5 G3:.5 E3:.5 D3:.5 D3:.5 | D4:.5 C#4:.5 B3:.5 B3:.5 C#4:.5 B3:.5 A3:.5 A3:.5 | B3:.5 A3:.5 G3:.5 G3:.5 F#3:.5 E3:.5 A3:.5 A3:.5 | D4:.5 C#4:.5 B3:.5 B3:.5 C#4:.5 B3:.5 A3:.5 A3:.5 | B3:.5 A3:.5 G3:.5 G3:.5 F#3:.5 E3:.5 D3:.5 D3:.5 | A3:.5 F#3:.5 G3:.5 A3:.5 B3:.5 C#4:.5 D4:.5 D4:.5 | F#3:.5 D3:.5 E3:.5 E3:.5 G3:.5 E3:.5 F#3:.5 F#3:.5 | A3:.5 F#3:.5 G3:.5 A3:.5 B3:.5 C#4:.5 D4:.5 D4:.5 | A3:.5 F#3:.5 G3:.5 A3:.5 B3:.5 C#4:.5 D4:.5 D4:.5 | D3:.5 E3:.5 F#3:.5 F#3:.5 E3:.5 F#3:.5 G3:.5 G3:.5 | F#3:.5 G3:.5 A3:.5 F#3:.5 G3:.5 E3:.5 A3:.5 A3:.5 | D3:.5 E3:.5 F#3:.5 F#3:.5 E3:.5 F#3:.5 G3:.5 G3:.5 | F#3:.5 G3:.5 A3:.5 F#3:.5 G3:.5 E3:.5 D3:.5 D3:.5',{tempo:120,tempoLabel:'Allegro',repeat:true,focus:'每拍两个均匀八分音符',description:'铃木第一册 · 教材第 10 页 · A 段完整谱',practiceTips:['教材要求使用较短的弓，并在每个音符后停顿；先慢拉，再逐渐加快。','教材 B 变奏中段以省略线跳过，当前只录入完整写出的 A 段；不要将它当作 B 变奏全曲。']});
perpetualD.bars[0][0].bow='down';
const gFingering={G2:{string:'G',finger:0},A2:{string:'G',finger:1},B2:{string:'G',finger:3},C3:{string:'G',finger:4},D3:{string:'D',finger:0},E3:{string:'D',finger:1},'F#3':{string:'D',finger:3},G3:{string:'D',finger:4}};
const perpetualG=song('perpetual-motion-g','G 大调无穷动','Perpetual Motion in G Major',11,'G2:.5 A2:.5 B2:.5 B2:.5 A2:.5 B2:.5 C3:.5 C3:.5 | B2:.5 C3:.5 D3:.5 B2:.5 C3:.5 A2:.5 D3:.5 D3:.5 | G2:.5 A2:.5 B2:.5 B2:.5 A2:.5 B2:.5 C3:.5 C3:.5 | B2:.5 C3:.5 D3:.5 B2:.5 C3:.5 A2:.5 G2:.5 G2:.5 | C3:.5 B2:.5 A2:.5 A2:.5 B2:.5 A2:.5 G2:.5 G2:.5 | E3:.5 D3:.5 C3:.5 C3:.5 B2:.5 A2:.5 D3:.5 D3:.5',{key:'G',keyLabel:'G 大调',stringsLabel:'G、D 弦',fifths:1,tempo:120,tempoLabel:'Allegro',focus:'G 大调八分音符与换弦',description:'铃木第一册 · 教材第 11 页 · A 段印出片段（6 小节）',source:'教材印刷第 11 页（PDF 第 21 页）；A 段第 6 小节后标 etc.，后续未刊出，不作补写。',practiceTips:['这里只包含教材明确印出的 A 段六小节，结尾不是全曲终止。','下方 B 变奏也以 etc. 省略后续；需要完整版本时请另提供原谱。']});
perpetualG.theory=[{title:'G 大调与两根琴弦',body:'G 大调调号有一个升号 F♯。本片段从 G 弦空弦起，在 G、D 弦之间移动；音名和弦名须分别核对。',task:'先用音名读第 1–2 小节，再关闭辅助读谱。'},{title:'八分音符与教材省略号',body:'每小节八个八分音符，共四拍。教材在第 6 小节后写 etc.，表示后续未完整印出；这里的播放只覆盖已印出的片段。',task:'以慢速练习六小节，每拍数两个均匀的音。'}];
perpetualG.bars.flat().forEach(e=>Object.assign(e,gFingering[e.pitch]));perpetualG.bars[0][0].bow='down';
lessons.splice(1,0,twinkle,...variations,children,maySong,allegro,perpetualD,perpetualG,rhody,row);
lessons.forEach(l=>{if(!l.sections.length)l.sections=Array.from({length:Math.ceil((l.bars.length-(l.pickup?1:0))/4)},(_,i)=>({label:'乐句 '+(i+1),from:i*4+1+(l.pickup?1:0),to:Math.min(l.bars.length,(i+1)*4+(l.pickup?1:0))}));});
lessons.push((typeof module!=='undefined'&&module.exports?require('./laputa.js'):root.CelloLaputa).lesson);
lessons.push((typeof module!=='undefined'&&module.exports?require('./advanced.js'):root.CelloAdvanced).lesson);
lessons.push((typeof module!=='undefined'&&module.exports?require('./scars.js'):root.CelloScars).lesson);
lessons.push((typeof module!=='undefined'&&module.exports?require('./c-major.js'):root.CelloCMajor).lesson);
const library={version:3,lessons,planned:[]};
if(typeof module!=='undefined'&&module.exports)module.exports=library;else root.CelloLibrary=library;
})(globalThis);
