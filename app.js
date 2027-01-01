/* telas do app: início, matérias, caderno de erros e desempenho */
const ICO=['📝','🧩','➗','💻','🏥','🌅','⚖️','🏛️','📘','🤝','👴','🦟','🦴','🏞️','🗂️'];
const COR=['#2f6fd6','#7c4dce','#d9730d','#0e8fa8','#d1435b','#c98a00','#3a7d44','#8a5a44','#4553c4','#0f8f7a','#a2478f','#b5533c','#2e8b8b','#5b7f2b','#7a5c9e'];
const pega=(k,p)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??p}catch(e){return p}};
const guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const chaveDia=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const diaAtras=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
/* cada resposta conta no dia em que foi dada (alimenta o gráfico e a sequência) */
function anota(ok){const h=pega('hist_v1',{}),k=chaveDia(),v=h[k]||[0,0];v[ok?0:1]++;h[k]=v;guarda('hist_v1',h)}
function sequencia(){const h=pega('hist_v1',{});let n=0;for(let i=h[chaveDia()]?0:1;h[chaveDia(diaAtras(i))];i++)n++;return n}
const pct=(a,b)=>b?Math.round(a*100/b):0;
function numeros(){const hj=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
return DISC.map((d,i)=>{const tops=d.ids.map((id,j)=>{if(!noConcurso(id))return null;const t=TOPICOS[id];const s=pega(t.chave,{}),r=Object.values(s.r||{}),e=Object.values(s.e||{});
return{id,d:i,nome:d.nomes[j],total:t.questoes.length,feitas:r.length,certas:r.filter(Boolean).length,erros:e.length,hoje:e.filter(x=>x.due<=hj).length}}).filter(Boolean);
const soma=k=>tops.reduce((a,t)=>a+t[k],0);return{i,nome:d.nome,tops,total:soma('total'),feitas:soma('feitas'),certas:soma('certas'),erros:soma('erros'),hoje:soma('hoje')}})}

/* ordem do Anexo II dos editais nos conhecimentos específicos (Analista; depois ACE). Vale para Matérias, Andamento e cronograma */
const ORDEM_ESP=[1501,1502,1503,1504,1505,1506,1507,1508,1509,1510,702,703,1511,1512,1513,706,707,1514,1402,
401,402,403,404,405,406,1101,1105,1109,1102,1103,1108,1106,1104,1110,1111,1107,1112,901];
const discDe=t=>DISC.findIndex(d=>d.ids.includes(t));
function posTopico(t){const i=ORDEM_ESP.indexOf(t),d=discDe(t);return i>=0?100000+i:d*1000+DISC[d].ids.indexOf(t)}
/* concurso de Itaitinga: as pastas seguem o edital (comuns separadas, o que é do cargo numa só) */
const COMUNS=[[0,[0]],[1,[1,2],'Raciocínio Lógico Matemático'],[13,[13]]];
const porEdital=()=>{const c=ativo();return!!c&&/itaitinga/i.test(c.nome||'')};
const nomeDisc=i=>{if(!porEdital())return DISC[i].nome;const g=COMUNS.find(x=>x[1].includes(i));return g?g[2]||DISC[i].nome:'Conhecimentos Específicos'};
function pastas(){const N=numeros();if(!porEdital())return N.map(d=>({...d,discs:[d.i],ico:ICO[d.i]||'📗',cor:COR[d.i]}));
const comuns=COMUNS.flatMap(x=>x[1]),esp=N.map(d=>d.i).filter(i=>!comuns.includes(i));
return COMUNS.concat([[esp[0],esp,'Conhecimentos Específicos','🎯','#c2410c']]).map(([i,discs,nome,ico,cor])=>{const tops=discs.flatMap(x=>N[x].tops);if(nome==='Conhecimentos Específicos')tops.sort((a,b)=>posTopico(a.id)-posTopico(b.id));const soma=k=>tops.reduce((a,t)=>a+t[k],0);
return{i,discs,nome:nome||N[i].nome,ico:ico||ICO[i],cor:cor||COR[i],tops,total:soma('total'),feitas:soma('feitas'),certas:soma('certas'),erros:soma('erros'),hoje:soma('hoje')}})}
if(location.hostname.endsWith('.github.io')&&'serviceWorker' in navigator){/* versão nova entra sozinha, sem precisar fechar e abrir duas vezes */
if(navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
navigator.serviceWorker.register('sw.js').then(r=>{/* o app que fica aberto no celular procura versão nova toda vez que você volta para ele */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{})}
const total=(N,k)=>N.reduce((a,d)=>a+d[k],0);
function tela(qual,titulo,sobre,placarTxt){const aula=qual==='aula';$('#home').hidden=aula;$('#aula').hidden=!aula;
document.querySelectorAll('#tabbar a').forEach(a=>a.classList.toggle('on',a.hash==='#'+(aula||qual==='disc'?'materias':qual)));
if(!aula){$('#tit').textContent=titulo;$('#sobre').textContent=sobre;$('#placar').innerHTML=placarTxt||'';scrollTo(0,0)}}
function rosca(certas,erradas,total){const f=certas+erradas,n=total||1,c=certas/n*100,e=erradas/n*100;
return`<div class="rosca"><div style="background:conic-gradient(var(--ok) 0 ${c}%,var(--er) ${c}% ${c+e}%,var(--bd) ${c+e}% 100%)"><b>${f?pct(certas,f)+'%':'0%'}</b></div>
<div class="leg"><div><i style="background:var(--ok)"></i><b>${certas}</b> certas</div><div><i style="background:var(--er)"></i><b>${erradas}</b> erradas</div><div><i style="background:var(--bd)"></i><b>${total-f}</b> por fazer</div><div class="mu">% de acerto no centro</div></div></div>`}
function semana(){const h=pega('hist_v1',{}),ds=[...Array(7)].map((_,i)=>{const d=diaAtras(6-i),v=h[chaveDia(d)]||[0,0];return{l:['dom','seg','ter','qua','qui','sex','sáb'][d.getDay()],c:v[0],e:v[1]}});
const max=Math.max(1,...ds.map(d=>d.c+d.e));
return`<div class="dias">${ds.map(d=>`<div><span>${d.c+d.e||''}</span><div class="col"><i style="height:${d.e/max*100}%;background:var(--er)"></i><i style="height:${d.c/max*100}%;background:var(--ok)"></i></div><span>${d.l}</span></div>`).join('')}</div>`}
const naSemana=()=>{const h=pega('hist_v1',{});let n=0;for(let i=0;i<=(new Date().getDay()+6)%7;i++){const v=h[chaveDia(diaAtras(i))];if(v)n+=v[0]+v[1]}return n};
function fracos(N,n){return N.flatMap(d=>d.tops).filter(t=>t.feitas>=5&&pct(t.certas,t.feitas)<80).sort((a,b)=>pct(a.certas,a.feitas)-pct(b.certas,b.feitas)).slice(0,n)}
const linhaTop=(t,dir)=>`<button class="lin" data-n="${t.id}"><span>${ICO[t.d]||'📗'} ${t.nome}<br><small class="mu">${nomeDisc(t.d)}</small></span><b>${dir}</b></button>`;
function liga(){const b=$('#home');b.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>{location.hash='t'+x.dataset.n});
b.querySelectorAll('[data-h]').forEach(x=>x.onclick=()=>{location.hash=x.dataset.h})}
function verInicio(){const N=numeros(),f=total(N,'feitas'),c=total(N,'certas'),h=pega('hist_v1',{})[chaveDia()]||[0,0],meta=pega('meta_v1',100),sem=naSemana(),ult=pega('ultimo_v1',0),fr=fracos(N,3);
const hr=new Date().getHours();tela('inicio',(hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite')+'! Bora estudar?','Rumo à Aprovação',`<span class="pl">🔥 ${sequencia()} dia(s) seguidos</span><span class="pl">${f} de ${total(N,'total')} questões</span>`);
let prox='';if(ult&&TOPICOS[ult]&&noConcurso(ult)){const t=N.flatMap(d=>d.tops).find(t=>t.id===ult);if(t)prox=`<h2>Continuar de onde parou</h2>`+linhaTop(t,'▶')}
$('#home').innerHTML=`<button class="chamada" data-h="provas"><b>📝 Simulado com prova em PDF</b><span>Envie uma prova e veja seus pontos fortes e fracos →</span></button>${cartaoConta()}${seletor()}${cartaoConcurso()}${resumoHoje()}<div class="tres"><div class="card"><b>${h[0]+h[1]}</b><small>hoje</small></div><div class="card"><b style="color:var(--ok)">${h[0]}</b><small>certas hoje</small></div><div class="card"><b style="color:var(--er)">${h[1]}</b><small>erradas hoje</small></div></div>
<div class="card"><div class="lin"><b>Meta da semana</b><span>${sem} de ${meta}</span></div><div class="barra"><i style="width:${Math.min(100,pct(sem,meta))}%;background:var(--ac)"></i></div></div>
<div class="card">${rosca(c,f-c,total(N,'total'))}</div>${prox}
${total(N,'hoje')?`<button class="opt on" data-h="erros">🔁 Revisar ${total(N,'hoje')} erro(s) de hoje</button>`:''}
<h2>🎯 Estude mais isto</h2>${fr.length?fr.map(t=>linhaTop(t,pct(t.certas,t.feitas)+'%')).join(''):'<div class="card mu">Aparece quando um tópico tiver 5 respostas ou mais e menos de 80% de acerto.</div>'}
${prox?'':'<button class="opt on" data-h="materias">📚 Escolher uma matéria</button>'}`;ligaPlano(verInicio);ligaRev(verInicio);ligaSeletor(verInicio)}
/* concluído = aula marcada no cronograma */
const concluidos=()=>new Set(salvos().flatMap(c=>((c.plano||{}).itens||[]).filter(x=>x.t&&x.feito&&x.tipo==='Teoria e mapa').map(x=>x.t)));
function verMaterias(){const N=pastas().filter(d=>d.tops.length),C=concluidos(),vistos=d=>d.tops.filter(t=>C.has(t.id)).length;tela('materias','Matérias','Rumo à Aprovação',`<span class="pl">${N.length} matérias</span><span class="pl">${N.reduce((a,d)=>a+d.tops.length,0)} tópicos</span><span class="pl ok">✔ ${N.reduce((a,d)=>a+vistos(d),0)} concluídos</span>`);
$('#home').innerHTML=seletor()+'<div class="grade">'+N.map(d=>`<button class="dsc" style="--m:${d.cor}" data-h="d${d.i}"><span>${d.ico}</span><b>${d.nome}</b><small>${vistos(d)===d.tops.length?'✅ Matéria concluída':`${vistos(d)} de ${d.tops.length} concluídos`}${d.feitas?' · '+pct(d.certas,d.feitas)+'% de acerto':''}</small><div class="barra"><i style="width:${pct(vistos(d),d.tops.length)}%;background:var(--ok)"></i></div></button>`).join('')+'</div>';liga();ligaSeletor(verMaterias)}
function verDisc(i){disc=i;const d=pastas().find(p=>p.discs.includes(i)),C=concluidos();tela('disc',d.nome,'Matéria',`<span class="pl ok">✔ ${d.certas}</span><span class="pl er">✘ ${d.feitas-d.certas}</span><span class="pl">${d.feitas} de ${d.total}</span>`);
$('#home').innerHTML='<button class="opt" data-h="materias">← Matérias</button>'+d.tops.map((t,j)=>`<button class="top" data-n="${t.id}"><b>${C.has(t.id)?'✅':j+1}</b><span>${t.nome}${C.has(t.id)?'<br><small style="color:var(--ok)">Concluído</small>':''}<div class="barra"><i style="width:${t.certas/t.total*100}%;background:var(--ok)"></i><i style="width:${(t.feitas-t.certas)/t.total*100}%;background:var(--er)"></i></div><small class="mu">${t.feitas} de ${t.total} feitas · ${t.erros} no caderno de erros</small></span></button>`).join('');liga()}
function verErros(){const N=numeros(),l=N.flatMap(d=>d.tops).filter(t=>t.erros).sort((a,b)=>b.hoje-a.hoje||b.erros-a.erros);
tela('erros','Caderno de erros','Revisão',`<span class="pl er">${total(N,'erros')} no caderno</span><span class="pl">${total(N,'hoje')} para hoje</span>`);
$('#home').innerHTML=seletor()+(l.length?'<p class="mu">Toque num tópico para abrir a revisão dele.</p>'+l.map(t=>`<button class="lin" data-rev="${t.id}"><span>${ICO[t.d]||'📗'} ${t.nome}<br><small class="mu">${nomeDisc(t.d)}${t.hoje?' · '+t.hoje+' para hoje':''}</small></span><b style="color:var(--er)">${t.erros}</b></button>`).join(''):'<div class="card">Nenhum erro guardado. Cada questão que você errar aparece aqui.</div>');ligaSeletor(verErros);
$('#home').querySelectorAll('[data-rev]').forEach(b=>b.onclick=()=>{history.pushState(null,'','#t'+b.dataset.rev);abrir(+b.dataset.rev);aba('rev')})}
function verDesempenho(){const N=numeros(),f=total(N,'feitas'),c=total(N,'certas'),meta=pega('meta_v1',100);
tela('desempenho','Desempenho','Seus números',`<span class="pl ok">✔ ${c}</span><span class="pl er">✘ ${f-c}</span><span class="pl">🔥 ${sequencia()}</span>`);
const m=N.filter(d=>d.feitas).sort((a,b)=>pct(a.certas,a.feitas)-pct(b.certas,b.feitas));
$('#home').innerHTML=`<button class="chamada" data-h="simulados"><b>📊 Desempenho nos simulados</b><span>Evolução, pontos fortes e fracos das provas que você fez →</span></button>${seletor()}<div class="card">${rosca(c,f-c,total(N,'total'))}</div>
<h2>Últimos 7 dias</h2><div class="card">${semana()}<p class="mu">O gráfico por dia soma todos os concursos, a partir de 23/12/2026.</p></div>
<h2>Acerto por matéria</h2><div class="card">${m.length?m.map(d=>{const p=pct(d.certas,d.feitas);return`<div class="lin"><span>${ICO[d.i]||'📗'} ${d.nome}</span><b>${p}%</b></div><div class="barra"><i style="width:${p}%;background:var(--${p<60?'er':p<80?'wn':'ok'})"></i></div><small class="mu">${d.certas} certas · ${d.feitas-d.certas} erradas</small>`}).join(''):'<p class="mu">Responda questões para ver o gráfico.</p>'}</div>
<div class="card"><label>Meta de questões por semana: <input class="meta" id="meta" type="number" min="1" inputmode="numeric" value="${meta}"></label></div>`;
liga();ligaSeletor(verDesempenho);$('#meta').onchange=e=>{const v=Math.round(+e.target.value);if(v>0)guarda('meta_v1',v);else e.target.value=pega('meta_v1',100)}}

;
/* edital -> matérias -> cronograma. Leitura por palavras-chave, no próprio celular. */
const semAc=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[ \t\u00a0]+/g,' ');
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RX_DISC=[/lingua portuguesa|\bportugues\b/,/raciocinio logico/,/\bmatematica\b(?! financeira)/,/\binformatica\b/,/saude publica|sistema unico de saude|\bsus\b/,/conhecimentos (sobre|de|do municipio de|acerca de) (o municipio de )?fortaleza|historia de fortaleza/,/direito constitucional|nocoes de constitucional/,/direito administrativo/,/\b8\.?112\b/,/etica no servico|etica na administracao|\b1\.?171\b/,/direito previdenciario|seguridade social|previdencia social/,/combate (a|as|de) endemias|agente de endemias|\b11\.?350\b/,/fisioterapi/,/(conhecimentos( gerais)?|aspectos|historia).{0,30}itaitinga/,/nocoes de rotinas administrativas|arquivologia|redacao oficial/,/analista administrativo|nocoes de administracao geral/];
const RX_TOP={16:/estruturacao do texto/,17:/equivalencia e transformacao/,18:/flexao (nominal|verbal)/,113:/graficos e tabelas/,114:/logica do cotidiano/,1514:/lei anticorrupcao|12\.846|lei de acesso|12\.527|acesso a informacao/,1513:/accountability|controle interno|controle externo|controle social|controle administrativo|controles administrativo|controle legislativo|controle judicial|responsabilidade fiscal|101\/2000|controle na administracao/,1512:/planejamento e orcamento|planos e programas|flexibilizacao|terceirizacao|privatizacao|concessoes|parcerias publico|consorcios publicos|organizacoes da sociedade/,1511:/politicas publicas|tipos de politicas|arranjos institucionais|participacao social|estado e politicas|^redes$|conselhos de politicas/,1510:/principios explicitos|principios .*implicitos|paradigmas da administracao|reformas administrativas|estrutura e organizacao da administracao|governabilidade|governanca publica|gestao por resultados|governo digital/,1509:/gestao de materiais|classificacao de materiais|gestao de estoques|gestao de almoxarifados|gestao patrimonial/,1508:/^conceitos$|ciclos? de projetos|gestao (de|por) processos|cadeia de valor|hierarquia de processos|analise e desenho de processos|fluxograma|mapeamento de processos|gestao de projetos|gerenciamento de projetos|metodos ageis/,1507:/gestao (estrategica )?de pessoas|(por|de) competencias|recrutamento|selecao de pessoas|treinamento e desenvolvimento|avaliacao de desempenho|gestao de conflitos|gestao (da|de) mudanca/,1506:/^tipos de controle$|^controle$|processo de controle|controle do desempenho|indicadores( de desempenho)?$|instrumentos de controle/,1505:/^comunicacao$|lideranca|motivacao|trabalho em equipe|comunicacao organizacional|cultura (organizacional|e clima)|clima organizacional|^direcao$/,1504:/^conceitos basicos$|estruturas? organizacion|modelos? de organizacao|departamentalizacao|^organizacao$/,1503:/planejamento estrategico|gestao estrategica|estrategico, tatico|^planejamento$/,1502:/ferramentas.{0,40}(decisao|qualidade)|gestao (da|de) qualidade/,1501:/funcoes da administracao|processo decisorio|tipos de decis|resolucao de problemas(?! envolvendo)|administracao geral|^administracao$/,1401:/^servicos publicos$|\bservicos publicos\.|concessao e permissao|\b8\.?987\b/,1402:/protecao de dados|\blgpd\b|13\.?709/,1403:/gestao de documentos|gestao documental/,1404:/arquivologia|metodos de arquivamento/,1405:/redacao oficial/,1406:/atendimento ao publico|qualidade no atendimento/,1407:/rotinas administrativas|controle de agendas/,1408:/administracao de materiais/,1111:/agentes? etiologic|criterios tecnicos para aplicacao|tipos de equipamentos/,1112:/responsabilidade profissional|respeito a populacao|comunicacao interpessoal|trabalho em equipe|relacionamento comunitario/,111:/regress|reversao/,112:/sistemas? de numeracao|\bnumeracao\b/,1:/ortografi/,2:/acentuacao/,3:/substantivo|adjetivo|adverbio|classes? (de|gramaticais)|classes? de palavras/,4:/preposic|conjunc|conectiv[oa]s? textua|classes? de palavras/,5:/pronom|colocacao pronominal|formas de tratamento/,6:/\bverbo|verbal dos tempos|tempos e modos|vozes verbais/,7:/formacao de palavras|estrutura das palavras/,8:/periodo simples|termos da oracao|sintaxe da oracao|sintaxe/,9:/periodo composto|coordenacao|subordinacao/,10:/pontuacao/,11:/concordancia/,12:/regencia/,13:/\bcrase/,14:/coesao|coerencia|significacao das palavras|sinonim|semantica/,15:/interpretacao de textos?|compreensao (e interpretacao )?de textos?/,
101:/proposic|conectivos/,102:/tabelas?.verdade/,103:/equivalencia(?! e transformacao)/,104:/negacao/,105:/quantificador|diagramas? logic|silogism/,106:/argumentacao|argumentos? logic|logica de argumenta/,107:/verdades? e mentiras?/,108:/associacao (logica|de informac)|relacoes arbitrarias/,109:/sequencias? (logic|numeric)|sequencias, reconhecimento/,110:/conjuntos/,
201:/multiplos|divisores|\bmmc\b|\bmdc\b|numeros (inteiros|naturais)|operacoes com numeros/,202:/fracoes|decimais|fracionari|numeros racionais/,203:/potenciac|radiciac|potencias/,204:/\brazao\b|proporc/,205:/regra de tres/,206:/porcentagem|percentagem/,207:/juros/,208:/equacao|equacoes|sistemas? de (equac|1)|inequac/,209:/funcoes? (afim|quadratic|exponencia|logaritm|do (1|primeiro|2|segundo))|relacoes e funcoes/,210:/progressao|progressoes|\bpa e pg\b/,211:/unidades? de medida|sistema (metrico|legal de medidas)|medidas de (tempo|comprimento|massa)/,212:/geometria plana|geometria basica|areas? e perimetros?/,213:/geometria espacial|volumes?\b.{0,30}solidos|solidos geometricos/,214:/estatistica|media aritmetica|mediana/,215:/analise combinatoria|principio de contagem|permutac/,216:/probabilidade/,
301:/hardware|perifericos/,302:/windows|sistemas? operaciona|arquivos e pastas|linux/,303:/editor(es)? de texto|\bword\b|writer/,304:/planilhas?|\bexcel\b|\bcalc\b/,305:/apresentacoes|powerpoint|impress\b/,306:/\binternet\b|redes de computadores|protocolos?.{0,20}(internet|redes?)|intranet|conceitos.{0,30}internet/,307:/navegadores?|correio eletronico|\be-?mail\b|sitios? de busca/,308:/virus|malware|phishing|seguranca (da|de) informacao/,309:/backup|copia de seguranca|antivirus|firewall|seguranca (da|de) informacao/,310:/nuvem|cloud|colaborativ/,
401:/historia (do sus|das politicas de saude)|reforma sanitaria|evolucao.{0,30}saude|sus na constituicao/,402:/8\.?080/,403:/8\.?080|competencias.{0,30}(sus|direcao)/,404:/8\.?142|controle social|participacao (social|da comunidade)|conselhos? de saude/,405:/7\.?508|atencao basica|atencao primaria|financiamento (do|da) (sus|saude)|\bpnab\b/,406:/vigilancia (em saude|epidemiologica|sanitaria|ambiental)|endemias|11\.?350/,
1302:/lei organica/,1303:/lei organica/,1304:/lei organica/,1305:/estatuto dos servidores/,1306:/estatuto dos servidores/,1307:/estatuto dos servidores/,1308:/estatuto dos servidores/,1301:/historia de itaitinga|aspectos geograficos e municipios|emancipacao e fundacao|datas significativas|fatores economicos/,501:/historia (de|do municipio de) fortaleza|aspectos historicos/,502:/geografia (de|do municipio de) fortaleza|aspectos geograficos/,503:/cultura.{0,30}fortaleza|aspectos culturais/,504:/economia.{0,30}fortaleza|aspectos economicos|turisticos/,
601:/principios fundamentais|teoria da constituicao|conceito de constituicao/,602:/direitos e garantias fundamentais|direitos (e deveres )?individuais|art(igo|\.) ?5/,603:/habeas|mandado de seguranca|remedios constitucionais/,604:/direitos sociais|nacionalidade|direitos politicos/,605:/organizacao (politico|do estado)|administracao publica na constituicao/,606:/poder (legislativo|executivo|judiciario)|organizacao dos poderes/,607:/controle de constitucionalidade|funcoes essenciais/,
701:/principios (da administracao|administrativos|basicos|expressos)/,702:/administracao (direta|indireta)|organizacao administrativa|autarqui|descentralizacao/,703:/atos? administrativos?/,704:/poderes administrativos|poder de policia|poderes da administracao/,705:/agentes publicos|responsabilidade civil do estado|servidores publicos/,706:/licitac|14\.?133|contratos administrativos/,707:/improbidade|controle (da|na) administracao|8\.?429|14\.?230/,
801:/provimento|posse e exercicio/,802:/vacancia|remocao|redistribuicao/,803:/vencimento|remuneracao|vantagens|ferias/,804:/licencas|afastamentos|concessoes/,805:/deveres|proibicoes|penalidades|regime disciplinar/,806:/sindicancia|processo (administrativo )?disciplinar/,
901:/etica e moral|etica, moral|principios e valores|cidadania/,902:/1\.?171|codigo de etica profissional do servidor/,903:/1\.?171|comiss(ao|oes) de etica/,904:/conflito de interesses|acesso a informacao|12\.?527|12\.?813/,
1001:/seguridade social/,1002:/segurados|dependentes/,1003:/filiacao|carencia|qualidade de segurado|inscricao do segurado/,1004:/custeio|salario.de.contribuicao|8\.?212/,1005:/auxilio|incapacidade|salario.(familia|maternidade)/,1102:/arbovirose|dengue|chikungunya|\bzika\b|aedes/,1103:/zoonose|\braiva\b|leishman|leptospir|doenca de chagas|peconhent|roedor|escorpi/,1104:/trabalho de campo|visita domiciliar|reconhecimento geografico|liraa|larvicid|ovitramp/,1105:/vigilancia em saude|vigilancia epidemiologica|epidemiolog|notificacao compulsoria|indicadores de saude/,1106:/saneamento|residuos solidos|educacao em saude|educacao ambiental|meio ambiente|potabilidade/,1107:/imunizacao|vacinacao|biosseguranca|rede de frio|\bepi\b/,1201:/ortopedi|traumat/,1202:/neurolog|neurofuncional/,1203:/cardio|respirat|pneumo/,1204:/fisioterapia.*(sus|saude publica|coletiva)|emulti|domiciliar/,1205:/deontolog|coffito|etica.*fisioterap|legislacao profissional/,1101:/\b11\.?350\b|atribuicoes do (agente|ace)|agente de combate (a|as) endemias/,1006:/aposentadoria|pensao por morte|prestacao continuada|\bbpc\b|8\.?213/,1108:/malaria|toxoplasm/,1109:/historia natural|14\.?799|niveis de prevencao/,1110:/inseticida|resistencia dos vetores|armazenamento, transporte|poluicao|contaminacao do solo/};
const FORA=[['Atualidades',/\batualidades\b/],['Matemática Financeira',/matematica financeira/],['Administração Pública',/nocoes de administracao(?! publica na)|administracao (publica|geral)\s*:/],['Conhecimentos Bancários',/conhecimentos bancarios/],['Vendas e Negociação',/vendas e negociacao/],['Redação',/\bredacao\b(?! oficial)|prova discursiva/],['Contabilidade',/contabilidade/],['Administração Financeira e Orçamentária',/orcamento publico|administracao financeira e orcamentaria|\bafo\b/],['Direito Penal',/direito penal/],['Direito Civil',/direito civil/],['Direito Tributário',/direito tributario|legislacao tributaria/],['Legislação de Trânsito',/legislacao de transito|codigo de transito/],['Estatuto dos Servidores (estadual ou municipal)',/estatuto dos (servidores|funcionarios)/],['Lei Orgânica do Município',/lei organica/],];
/* limpa marcações de arquivo .md, mantendo os títulos (#) para separar as seções */
const limpaMd=t=>String(t).replace(/\r/g,'').replace(/<[^>\n]+>/g,' ').replace(/!?\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*`~]|__/g,'')
.replace(/^[ \t]*\|?[ \t:|-]{3,}\|?[ \t]*$/gm,'').replace(/^[ \t]*(?:[-+>]|\d+\))[ \t]+/gm,'').replace(/[ \t]*\|[ \t]*/g,'; ').replace(/^[; ]+|[; ]+$/gm,'');
const semMarca=t=>t.replace(/^[ \t]*#{1,6}[ \t]*/gm,'');
/* título: nível pelo número de # ; em texto comum, linhas "Cargo ..." */
function titulos(l){return l.map((x,i)=>{const m=x.match(/^\s*(#{1,6})\s+(.*)/);if(m)return{i,n:m[1].length,t:semAc(m[2])};
const s=semAc(x).trim();return/^(cargo|emprego|funcao)\b/.test(s)&&s.length<90?{i,n:7,t:s}:null}).filter(Boolean)}
const COMUM=/conhecimentos (basicos|comuns|gerais)|comu(m|ns) a todos/;
function trecho(l,hs,alvo){const faixa=h=>{const p=hs.find(x=>x.i>h.i&&x.n<=h.n);return[h.i,p?p.i:l.length]};
const achei=hs.filter(h=>h.t.includes(alvo));if(!achei.length)return'';
const comuns=hs.filter(h=>COMUM.test(h.t)&&!achei.includes(h));
const marca=new Set();achei.concat(comuns).forEach(h=>{const[a,b]=faixa(h);for(let i=a;i<b;i++)marca.add(i)});
return l.filter((x,i)=>marca.has(i)).join('\n')}
const DT='(\\d{1,2}[\\/.]\\d{1,2}[\\/.]20\\d\\d|\\d{1,2} de [a-z]+ de 20\\d\\d)',rx=p=>new RegExp(p,'g');
const INFO=[[/data.*prova|prova.*data|^quando/,rx('provas? (objetivas? )?.{0,90}?'+DT)],
[/taxa|valor/,rx('taxa de inscricao.{0,160}?r\\$ ?\\d|valor da taxa.{0,160}?r\\$ ?\\d')],[/isenc/,rx('isencao.{0,100}?'+DT+'|hipotese.{0,30}isencao|isencao da taxa')],
[/inscric/,rx('inscricoes.{0,100}?'+DT+'|periodo de inscric.{0,100}?'+DT)],
[/salario|vencimento|remunerac/,rx('r\\$ ?\\d{1,2}\\.\\d{3}|salario|vencimento base|remuneracao')],[/vaga/,rx('\\d+ ?(\\([a-z ]+\\) )?vagas?|total de vagas')],[/requisito|escolaridade/,rx('pre-?requisitos?|escolaridade|nivel (medio|superior|fundamental|tecnico)')],
[/banca|organizadora/,rx('responsabilidade tecnica|banca|organizadora')],[/etapa|fase/,rx('seguintes (fases|etapas)|etapas? do concurso|fases? do concurso')],[/jornada|carga horaria/,rx('jornada|carga horaria|horas semanais|\\b\\d0h\\b')]];
function trechos(txt,re){const plano=semMarca(txt).replace(/\s+/g,' '),s=semAc(plano),out=[];let m,ult=-999;re.lastIndex=0;
/* mesmas posições com e sem acento: o texto é comparado caractere a caractere */
const base=[...plano.normalize('NFC')].map(c=>semAc(c)[0]||' ').join('');
while((m=re.exec(base))&&out.length<4){if(m.index-ult<220)continue;ult=m.index;out.push('…'+plano.normalize('NFC').slice(Math.max(0,m.index-60),m.index+180).trim()+'…')}
return out}
/* outros jeitos que o edital escreve um assunto que já está no app */
const RX_ALIAS={201:/numeros reais/,215:/principio (aditivo|multiplicativo)/,701:/principios constitucionais da administracao|^administracao publica$/,901:/etica e relacionamento/,3:/relacoes que estabelecem/,106:/logica (dedutiva|argumentativa)|quantitativa/,110:/pertinencia|inclusao e igualdade/,111:/regress|reversao/,112:/numeracao/,208:/algebra basica|sistemas lineares/,401:/organizacao, estrutura e funcionamento/,1101:/mobilizacao comunitaria/,1102:/caracteristicas biologicas dos vetores|criadouros|proliferacao de vetores/,1104:/visitas domiciliares|inspec|controle quimico|manejo ambiental|pesquisa entomologica|bloqueio|pesquisa de focos|depositos e recipientes|preenchimento de formularios|atualizacao cadastral/,1105:/situacoes de risco/,1106:/orientacao a populacao|mobilizacao comunitaria|orientacao comunitaria|campanhas educativas|articulacao com escolas|agua para consumo|esgotamento|condicoes de moradia|limpeza urbana/,1107:/acidentes de trabalho|seguranca durante as atividades|higienizacao e armazenamento/};
const RX_NAO=/cargo|anexo|conteudo|programa|edital|requisito|inscric|\bprovas?\b|\bvagas?\b|disposic|atribuic|\bnivel\b|observac|total|quadro|cronograma|resultado|recurso|remunera|salario|vencimento|taxa|etapa|isencao|\bdata\b|capitulo|secao|local|horario|questoes|pontos|peso|conhecimentos? (basicos|gerais|especificos|comuns)$|^disciplinas?$/;
const conhecida=n=>RX_DISC.some(r=>r.test(n))||Object.values(RX_TOP).some(r=>r.test(n))||DISC.some(d=>semAc(d.nome)===n);
/* procura o assunto dentro do próprio conteúdo do app (teoria, temas e mapa de cada tópico) */
const VAZIAS=new Set('para como entre sobre pelo pela suas seus seu sua dos das nos nas uma umas uns com sem que nocoes conceito conceitos basico basica basicos basicas geral gerais principais aspectos problemas envolvendo aplicacao aplicacoes tipos uso utilizacao nivel nivelde forma formas especiais'.split(' '));
let IDX=null;
function indice(){return IDX||(IDX=DISC.flatMap(d=>d.ids.map((id,j)=>{const t=TOPICOS[id];
const forte=semAc([d.nomes[j],...Object.values(t.temas||{}).map(x=>x[0]),JSON.stringify(t.mapa||''),(String(t.teoria).match(/<(h\d|b)>[^<]*<\//g)||[]).join(' ')].join(' '));
return{id,forte,tudo:forte+' '+semAc(String(t.teoria).replace(/<[^>]+>/g,' ')+' '+Object.values(t.temas||{}).map(x=>x[1]).join(' '))}})))}
const palavras=n=>[...new Set(n.split(/[^a-z0-9]+/).filter(p=>p.length>2&&!VAZIAS.has(p)).map(p=>p.length>6?p.slice(0,p.length>8?7:6):p.replace(/(oes|ao|s)$/,'')))].filter(p=>p.length>2);
/* devolve os tópicos onde o assunto aparece; vazio = não achei */
function cobre(n,sec,ids){const lei=n.match(/^(?:lei(?: federal| complementar)?|emenda constitucional|decreto)\D{0,6}([\d.]+)\/\d{4}/);
if(lei){const num=lei[1].replace(/\./g,'\\.?'),re=new RegExp((n.startsWith('emenda')?'(emenda constitucional|\\bec)\\D{0,6}':'\\b')+num+'\\b');
return indice().filter(t=>(!ids||ids.includes(t.id))&&re.test(t.tudo)).slice(0,2).map(t=>t.id)}
const ps=palavras(n);if(!ps.length)return[];const rx=ps.map(p=>new RegExp('\\b'+p));
const conta=(txt,r)=>(txt.match(new RegExp(r.source,'g'))||[]).length;
let ach=indice().map(t=>{const f=rx.filter(r=>r.test(t.forte)).length,a=rx.filter(r=>r.test(t.tudo)).length;
const vale=ps.length===1?f===1||conta(t.tudo,rx[0])>=3:(ps.length<4?a===ps.length&&(f>0||ps.length>2):a>=Math.ceil(ps.length*.75)&&f>0);return vale?{id:t.id,p:f*10+a}:null}).filter(Boolean);
if(ids)ach=ach.filter(t=>ids.includes(t.id));
/* dentro de uma matéria conhecida, só vale tópico dela */
if(sec){const ds=RX_DISC.map((r,i)=>r.test(sec)?i:-1).filter(i=>i>=0);if(/raciocinio|matematic/.test(sec))ds.push(1,2);
if(ds.length){const ok=new Set(ds.flatMap(i=>DISC[i]?DISC[i].ids:[]));ach=ach.filter(t=>ok.has(t.id))}}
return ach.sort((a,b)=>b.p-a.p).slice(0,2).map(x=>x.id)}
/* acha os títulos de matéria dentro do edital e diz o que o guia não tem */
/* só o conteúdo programático: fora ficam capa, assinaturas, formulários e outros anexos */
function areaConteudo(txt){const l=txt.split('\n'),n=l.map(x=>semAc(x).replace(/^[\s#\d.\-]+/,'').trim());
const titulo=n.map((x,i)=>x.length<110&&/^(anexo [ivxl\d]+\W{0,4})?(d[oa]s? )?(conteudos? programaticos?|objetos de avaliacao)/.test(x)?i:-1).filter(i=>i>=0);
let ini=titulo.length?titulo[titulo.length-1]:0;
let fim=n.findIndex((x,i)=>i>ini+2&&x.length<110&&/^(anexo [ivxl\d]+\b(?!.{0,40}(conteudo|programa))|formulario|requerimento|modelo de|declaracao|cronograma (de|do|previsto))/.test(x));
return l.slice(ini,fim<0?l.length:fim)}
/* um título só vale como matéria se tiver cara de disciplina */
const RX_CARA=/portugues|matematic|raciocinio|informatica|\bsaude\b|\bsus\b|\bdireito\b|legislac|estatuto|lei organica|^nocoes|^conhecimentos (de|do|da|sobre|gerais d)|atualidades|etica|administrac|arquivologia|contabilidade|auditoria|economia|estatistica|historia|geografia|pedagog|didatic|educac|atendimento|primeiros socorros|redacao|ingles|espanhol|seguranca|transito|ambiente|enfermagem|fisioterap|endemias|assistencia social|tributari|orcament|financ|logistica|\blibras\b|direitos humanos/;
function faltantes(txt){const heads=[];let atual=null;
for(const bruta of areaConteudo(txt)){
const md=bruta.match(/^\s*#{1,6}\s+(.*)/);
const partes=md?[md[1]+':']:bruta.split(/(?<=[.;])\s+(?=[A-ZÀ-Ú][A-ZÀ-Ú \/-]{4,60}:)/);
for(const p of partes){const m=p.match(/^\s*([A-ZÀ-Ú][^:.;]{3,70}):\s*(.*)$/);
const caixa=!m&&/^\s*[A-ZÀ-Ú][A-ZÀ-Ú \/-]{5,60}\s*$/.test(p);
const solta=!m&&!caixa&&/^\s*(Noções de|Conhecimentos de|Legislação|Direito )[^.;,]{0,60}$/.test(p);
if(m||caixa||solta){const nome=(m?m[1]:p).trim().replace(/^[\d.\- ]+/,''),n=semAc(nome);
if(/^conhecimentos especificos/.test(n)){atual={nome,n,corpo:m?m[2]:'',esp:true};heads.push(atual);continue}
if(!RX_CARA.test(n)&&!conhecida(n)){if(atual)atual.corpo+='\n'+p;continue}
if(RX_NAO.test(n)||nome.split(' ').length>9){atual=null;continue}
atual={nome,n,corpo:m?m[2]:''};heads.push(atual)}else if(atual)atual.corpo+='\n'+p}}
const materias=[],assuntos=[],noApp=[],vistos=new Set();
heads.forEach(h=>{const temDisc=RX_DISC.some(r=>r.test(h.n))||DISC.some(d=>semAc(d.nome)===h.n);
if(!h.esp&&!conhecida(h.n)){if(!vistos.has(h.n)&&h.corpo.trim().length>3){vistos.add(h.n);materias.push(h.nome)}return}
if(temDisc||h.esp)h.corpo.split(/;|\.(?=\s|$)|\n/).forEach(a=>{const t=a.trim().replace(/^[\d.\- )]+/,''),n=semAc(t);
if(t.length>4&&t.length<120&&!conhecida(n)&&!RX_NAO.test(n)&&!vistos.has(n)){vistos.add(n);const onde=cobre(n,h.n);if(onde.length)noApp.push(...onde);else assuntos.push(`${h.nome}: ${t}`)}})});
/* mesma matéria escrita de dois jeitos aparece uma vez só */
const unicas=materias.filter((m,i)=>!materias.some((o,j)=>{const a=semAc(m),b=semAc(o).replace(/ \(.*\)$/,'');return j<i?a.startsWith(b)||semAc(o).startsWith(a):j>i&&/\(/.test(o)&&a.startsWith(b)}));
return{materias:unicas,assuntos,noApp}}
/* edital organizado em "conhecimentos comuns" + "específicos por cargo": lê seção por seção */
function semRepeticao(txt){const l=txt.replace(/_{5,}/g,'').split('\n'),chave=x=>{const k=semAc(x).replace(/^[\s#]+/,'').replace(/\s+/g,' ').trim();return k.length>20?k.replace(/\d+/g,'0'):k},q={};
l.forEach(x=>{const k=chave(x);if(k)q[k]=(q[k]||0)+1});
/* a frase que o rodapé partiu volta a ser uma só */
return l.filter(x=>{const k=chave(x);return!(k&&(q[k]>=3||/^\d{1,3}$/.test(k)||/^(c|idib|idb)$/.test(k)))}).join('\n').replace(/(\b(?:da|de|do|das|dos|e)|,)[ \t]*\n\s*(?=[^#\s])/g,'$1 ')}
const RX_CARGO=/^(cargo|agente|analista|tecnico|assistente|auxiliar|professor|guarda|fiscal|auditor|enfermeiro|medico|motorista|fisioterapeuta|assessor|escriturario|recepcionista|vigia|psicologo|dentista|nutricionista|farmaceutico|contador|procurador|engenheiro|pedagogo|orientador|cuidador|porteiro|merendeira|operador)\b/;
function estrutura(txt){const secoes=[];let bloco='comum',cargo=null,atual=null,achouGrupo=false;
for(const x of areaConteudo(semRepeticao(txt))){const md=x.match(/^\s*#{1,6}\s+(.*)/),p=(md?md[1]:x).trim();
const caps=p.length>4&&p.length<90&&!/[a-zà-ÿ]/.test(p.replace(/\([^)]*\)/g,''))&&!/[;.]$/.test(p);
if(md||caps){const n=semAc(p).replace(/^[\d.\- ]+/,'').replace(/[:\s]+$/,'');
if(!n||/^anexo|conteudos? programaticos?/.test(n))continue;
if(/^conhecimentos (basicos|comuns|gerais)( (a|para) .*)?$/.test(n)){bloco='comum';cargo=null;atual=null;achouGrupo=true;continue}
if(/^conhecimentos especificos/.test(n)){bloco='esp';cargo=null;atual=null;achouGrupo=true;continue}
if(RX_CARGO.test(n)){bloco='esp';atual={nome:p.replace(/[:\s]+$/,''),n,cargo:n,corpo:''};cargo=n;secoes.push(atual);continue}
if(RX_CARA.test(n)||conhecida(n)){atual={nome:p.replace(/[:\s]+$/,''),n,cargo:bloco==='esp'?cargo:null,corpo:''};secoes.push(atual);continue}}
if(atual)atual.corpo+=(atual.corpo?'\n':'')+x}
const boas=secoes.filter(h=>h.corpo.trim().length>3);
/* só vale quando as matérias são títulos próprios; senão, usa a leitura comum */
return achouGrupo&&boas.length>1&&boas.some(h=>!h.cargo)?boas:null}
const temPalavra=(n,t)=>new RegExp('(^|[^a-z0-9])'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])').test(n);
/* acha o cargo mesmo abreviado ("analista adm", "vaga de analista"): cada palavra digitada começa uma palavra do nome.
   Nome igual ganha de nome parecido ("assistente social" não leva o "escolar" junto). */
const palavrasCargo=x=>semAc(x).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(p=>p&&!/^(de|da|do|em|e|o|a|vaga|cargo|para|so|somente|apenas)$/.test(p));
function achaCargos(cargos,termo){let t=palavrasCargo(termo);
/* "quero analista adm de Itaitinga": o que não aparece em nome de cargo nenhum e é só conversa sai da conta */
const nomes=cargos.flatMap(palavrasCargo);t=t.filter(p=>!/^(quero|queria|edital|concurso|prefeitura|municipal|municipio|itaitinga|meu|minha|para|pra|sou|20\d\d)$/.test(p)||nomes.includes(p));
t=t.map(p=>p.startsWith('administra')?'administra':p);if(!t.length||t.every(p=>p.length<3))return[];
const igual=cargos.filter(c=>palavrasCargo(c).join(' ')===t.join(' '));if(igual.length)return igual;
return cargos.filter(c=>{const w=palavrasCargo(c);return t.every(p=>w.some(x=>p.length<3?x===p:x.startsWith(p)))})}
/* nível de escolaridade do cargo, pelo quadro de requisitos */
function nivelDoCargo(bruto,cargo){const t=semAc(bruto).replace(/<br>/g,' ').replace(/[*_#]/g,'').replace(/[ \t]+/g,' '),nome=cargo.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s*');
const m=t.match(new RegExp(nome+'\\s*\\|\\s*[^|]{0,60}?(superior|ensino medio|nivel medio)'));return m?(m[1]==='superior'?'superior':'medio'):''}
/* matérias do app que podem cobrir uma seção */
const RX_SAUDE=/endemias|comunitario de saude|enferm|medico|dentista|odonto|farmac|nutricion|fisioterap|psicolog|saude/;
/* cargo fora da saúde: as matérias saem do que a própria seção pede */
const DO_CARGO=[[3,/informatica|planilhas|editor(es)? de texto/],[4,/\bsus\b|saude publica/],[6,/direito constitucional/],[7,/administracao publica|atos? administrativos?|licitac|organizacao administrativa|14\.?133/],[9,/\betica\b/],[10,/previdenci/],[15,/anticorrupcao|acesso a informacao|accountability|responsabilidade fiscal|orcamento publico|parcerias|politicas publicas|administracao publica|gestao de materiais|gestao patrimonial|almoxarifado|gestao de processos|gestao de projetos|fluxograma|gestao de pessoas|avaliacao de desempenho|processo de controle|controle do desempenho|lideranca|motivacao|estruturas organizacionais|modelos de organizacao|gestao estrategica|planejamento estrategico|funcoes da administracao|ferramentas da gestao de qualidade|processo decisorio|administracao geral|gestao estrategica/],[14,/arquivologia|redacao oficial|gestao de documentos|atendimento ao publico|rotinas administrativas|administracao de materiais|servicos publicos|protecao de dados|13\.?709/]];
const geral=h=>!!h.cargo&&!RX_SAUDE.test(h.n);
function discDaSecao(h){if(geral(h)){const c=semAc(h.corpo);return DO_CARGO.filter(x=>x[1].test(c)).map(x=>x[0])}
if(h.cargo)return/fisioterap/.test(h.n)?[4,9,12]:[4,9,11];const ds=RX_DISC.map((r,i)=>r.test(h.n)?i:-1).filter(i=>i>=0);
DISC.forEach((d,i)=>{if(semAc(d.nome)===h.n&&!ds.includes(i))ds.push(i)});
if(/raciocinio/.test(h.n)&&/matematic/.test(h.n))ds.push(2);
/* "conhecimentos gerais do município" só é Fortaleza se o município for Fortaleza */
return[...new Set(ds)].filter(i=>i!==5||/fortaleza/.test(h.n))}
function lerSecoes(secoes,filtroD,filtroT,cargos){const achou={},tops={},materias=[],assuntos=[],vistos=new Set();
const filtrando=filtroD.size||filtroT.size;
const marca=id=>{const i=DISC.findIndex(d=>d.ids.includes(id));if(i<0||(filtrando&&!filtroD.has(i)&&!filtroT.has(id)))return;achou[i]=true;tops[id]=true};
for(const h of secoes){if(h.cargo&&cargos.length&&!cargos.includes(h.cargo))continue;
const ds=discDaSecao(h);if(!ds.length){if(!filtrando&&!materias.includes(h.nome))materias.push(h.nome);continue}
if(filtrando&&!h.cargo&&!ds.some(i=>filtroD.has(i)||DISC[i].ids.some(id=>filtroT.has(id))))continue;
const ids=ds.flatMap(i=>DISC[i]?DISC[i].ids:[]),corpo=semAc(h.corpo).replace(/\s+/g,' ');let n0=0;
if(!h.cargo||geral(h))ids.forEach(id=>{if([RX_TOP[id],RX_ALIAS[id]].some(r=>r&&r.test(corpo))){marca(id);n0++}});
if(geral(h)){/* cada frase "Assunto: detalhes": o assunto só conta se o app tiver o título dele */
for(const f of h.corpo.replace(/\s+/g,' ').split(/\.(?=\s|$)/)){const t=f.trim(),cab=t.split(':')[0].trim(),n=semAc(cab);if(cab.length<5)continue;
const tem=ds.some(i=>RX_DISC[i]&&RX_DISC[i].test(n))||ids.some(id=>[RX_TOP[id],RX_ALIAS[id]].some(r=>r&&r.test(n)));
if(!tem&&!vistos.has(h.nome+n)){vistos.add(h.nome+n);assuntos.push(`${h.nome}: ${cab}`)}}continue}
for(const a of h.corpo.split(/;|\.(?=\s|$)|:(?=\s)|\n/)){const t=a.trim().replace(/^[\d.\- )]+/,''),n=semAc(t);
if(t.length<5||t.length>160)continue;
const onde=cobre(n,null,ids);
const al=onde.length?[]:ids.filter(id=>(RX_ALIAS[id]&&RX_ALIAS[id].test(n))||(RX_TOP[id]&&RX_TOP[id].test(n)));
if(onde.length||al.length){onde.concat(al).forEach(marca);n0+=onde.length+al.length}
else if(!(!h.cargo&&ids.some(id=>RX_TOP[id]&&RX_TOP[id].test(n)))&&!ids.some(id=>temPalavra(semAc(DISC.find(d=>d.ids.includes(id)).nomes[DISC.find(d=>d.ids.includes(id)).ids.indexOf(id)]),n))){
/* título de grupo, como "Saúde da mulher:", não conta como assunto que falta */
if(!new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*:').test(h.corpo)&&!vistos.has(h.nome+n)&&!(filtrando&&h.cargo)){vistos.add(h.nome+n);assuntos.push(`${h.nome}: ${t}`)}}}
if(!n0&&!h.cargo)ids.forEach(marca)}
return{achou,tops,fora:materias,assuntos}}
function dataProva(txt){let prova='';const M=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],todo=semAc(semMarca(txt)).replace(/\s+/g,' ');
const re=/provas?( escritas?| objetivas?)?[^.;]{0,90}?(\d{1,2})(?:[\/.](\d{1,2})[\/.](20\d\d)| de (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (20\d\d))/g;let m;
while((m=re.exec(todo))){const dt=`${m[4]||m[6]}-${String(m[3]||M.indexOf(m[5])+1).padStart(2,'0')}-${m[2].padStart(2,'0')}`;if(dt>chaveDia()&&!isNaN(new Date(dt+'T12:00'))){prova=dt;break}}
return prova}
function lerEdital(txt,pedido){const bruto=txt;txt=limpaMd(txt);
const termos=String(pedido||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean),infos=[],filtroD=new Set(),filtroT=new Set(),filtroF=[],cargos=[],avisos=[];
const secoes=estrutura(txt),doEdital=secoes?secoes.filter(h=>h.cargo):[],escolhidos=[];
for(const orig of termos){const t=semAc(orig).replace(/^(so |somente |apenas )?((o |a )?(cargo|vaga|materia|disciplina)( de| para)?:? )?/,'').trim();if(!t)continue;
const inf=INFO.find(x=>x[0].test(t));if(inf){infos.push({nome:orig,achados:trechos(txt,inf[1])});continue}
const casados=achaCargos(doEdital.map(h=>h.cargo),t);if(casados.length){escolhidos.push(...casados);const n=[...new Set(doEdital.filter(h=>casados.includes(h.cargo)).map(h=>h.nome))];
avisos.push(`Li os conhecimentos comuns e só ${n.length>1?'os cargos':'o cargo'}: ${n.join(' | ')}.`);continue}
const ds=DISC.map((d,i)=>i).filter(i=>semAc(DISC[i].nome).includes(t)||(RX_DISC[i]&&RX_DISC[i].test(t)));
if(ds.length){ds.forEach(i=>filtroD.add(i));continue}
const ts=Object.keys(RX_TOP).filter(id=>RX_TOP[id].test(t));if(ts.length&&!/^cargo|agente|analista|tecnico|assistente/.test(semAc(orig))){ts.forEach(id=>filtroT.add(+id));continue}
const f=FORA.find(x=>x[1].test(t)||semAc(x[0])===t);if(f){filtroF.push(f);continue}
cargos.push({orig,t})}
let alvo=txt;const l=txt.split('\n'),hs=titulos(l);
for(const c of cargos){const tr=trecho(l,hs,c.t);if(tr){alvo=alvo===txt?tr:alvo+'\n'+tr;avisos.push(`Li só a parte de “${c.orig}” (mais os conhecimentos comuns, se houver).`)}
else{const a=trechos(txt,new RegExp(c.t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'));infos.push({nome:c.orig,achados:a});
if(a.length)avisos.push(`Não consegui separar a seção de “${c.orig}”, então li o edital inteiro. Em .md, coloque o nome como título (## ${c.orig}).`)}}
if(secoes&&!cargos.length){/* cargo de um nível só lê o português e o raciocínio do nível dele */
let usadas=secoes;const niveis=[...new Set(escolhidos.map(c=>nivelDoCargo(bruto,c)))];
if(niveis.length===1&&niveis[0]){const outro=niveis[0]==='superior'?/nivel (medio|tecnico|fundamental)/:/nivel superior/;usadas=secoes.filter(h=>h.cargo||!outro.test(h.n))}
const r=lerSecoes(usadas,filtroD,filtroT,escolhidos);
const nomes=[...new Set(doEdital.map(h=>h.nome))];
if(nomes.length>1&&!escolhidos.length)avisos.unshift(`Este edital tem mais de um cargo: ${nomes.join(' | ')}. Escreva o seu no campo de busca para ler só ele.`);
filtroD.forEach(i=>{if(!r.achou[i])avisos.push(`Não achei “${DISC[i].nome}” no edital.`)});
const so=termos.length>0&&infos.length>0&&!filtroD.size&&!filtroT.size&&!escolhidos.length;
return{...r,fora:[...new Set(r.fora.concat(filtroF.map(f=>f[0])))],prova:dataProva(txt),infos,avisos,soInfo:so,cargos:so?nomes:[]}}
const s=semAc(semMarca(alvo)).replace(/-\n/g,'').replace(/\s+/g,' '),achou={},tops={};
const filtrando=filtroD.size||filtroT.size||filtroF.length;
let fora=FORA.filter(f=>f[1].test(s)).map(f=>f[0]);
DISC.forEach((d,i)=>{const porTema=d.ids.some(id=>filtroT.has(id));if(filtrando&&!filtroD.has(i)&&!porTema)return;
const cab=RX_DISC[i]&&RX_DISC[i].test(s),hits=d.ids.filter(id=>TOPICOS[id]&&RX_TOP[id]&&RX_TOP[id].test(s)&&(!porTema||filtroD.has(i)||filtroT.has(id)));
if(!filtrando){if(!cab&&hits.length<2)return;if(!cab&&[5,8].includes(i))return}else if(!cab&&!hits.length){avisos.push(`Não achei “${d.nome}” no edital.`);return}
achou[i]=true;(hits.length?hits:d.ids).forEach(id=>tops[id]=true);if(!hits.length)tops['todos'+i]=true});
let falta=faltantes(alvo);
falta.noApp.forEach(id=>{const i=DISC.findIndex(d=>d.ids.includes(id));if(i<0||(filtrando&&!filtroD.has(i)&&!filtroT.has(id)))return;
if(tops['todos'+i])return;achou[i]=true;tops[id]=true});
if(filtrando){fora=filtroF.filter(f=>f[1].test(s)).map(f=>f[0]);filtroF.filter(f=>!f[1].test(s)).forEach(f=>avisos.push(`Não achei “${f[0]}” no edital.`));
const nomes=[...filtroD].map(i=>RX_DISC[i]);falta={materias:[],assuntos:falta.assuntos.filter(a=>nomes.some(r=>r&&r.test(semAc(a.split(':')[0]))))}}
fora=[...new Set(fora.concat(falta.materias.filter(m=>!fora.some(f=>semAc(m).includes(semAc(f).replace(/ \(.*\)$/,''))))))];
const prova=dataProva(txt);
const soInfo=termos.length>0&&infos.length>0&&!filtrando&&alvo===txt&&cargos.every(c=>infos.some(x=>x.nome===c.orig));
return{achou,tops,fora,assuntos:falta.assuntos,prova,infos,avisos,soInfo,cargos:soInfo?[...new Set(doEdital.map(h=>h.nome))]:[]}}
async function carregaPdf(){if(!window.pdfjsLib)await new Promise((ok,erro)=>{const e=document.createElement('script');e.src='pdf.min.js';e.onload=ok;e.onerror=erro;document.head.appendChild(e)});
pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js'}
async function textoPdf(arq){await carregaPdf();
const doc=await pdfjsLib.getDocument({data:new Uint8Array(await arq.arrayBuffer()),isEvalSupported:false}).promise;let t='';
for(let i=1;i<=doc.numPages;i++){const c=await(await doc.getPage(i)).getTextContent();t+=c.items.map(x=>x.str+(x.hasEOL?'\n':'')).join('')+'\n'}return t}

/* ---------- montagem do cronograma ---------- */
const DIAS_S=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const dataDe=k=>new Date(k+'T12:00');
const br=k=>k.split('-').reverse().slice(0,2).join('/');
function intercala(grupos){const out=[],dado=grupos.map(()=>0);
for(;;){let best=-1;grupos.forEach((g,i)=>{if(g.i<g.l.length&&(best<0||dado[i]/g.peso<dado[best]/grupos[best].peso))best=i});
if(best<0)return out;const g=grupos[best];out.push(...g.l[g.i++]);dado[best]++}}
function montaFila(sel,pesos,fora){const grupos=[];
DISC.forEach((d,i)=>{const l=d.ids.filter(id=>sel.includes(id)).map(id=>[{t:id,d:i,tipo:'Teoria e mapa'}]);if(l.length)grupos.push({i:0,l,peso:pesos[i]||2})});
fora.forEach(nome=>grupos.push({i:0,l:[1,2,3,4,5,6,7,8].map(n=>[{nome,tipo:`Parte ${n} (material seu)`}]),peso:2}));
return intercala(grupos)}

/* ---------- telas ---------- */
let rascunho=null,verDias=14;
const crono=()=>{const c=ativo();return c&&c.plano||null};
const salvaPlano=p=>mudaConcurso(ativo().id,{plano:p});
const nomeItem=x=>x.t?DISC[x.d].nomes[DISC[x.d].ids.indexOf(x.t)]:x.nome||x.tipo;
/* semana conjunta: junta os blocos de todos os cronogramas; o que é comum aparece uma vez só */
const curto=c=>(c.plano.nome||c.nome).split('·').pop().trim();
const varios=()=>!!ativo()&&comPlano().length>1;
const junto=()=>varios()&&mesclar();
const opcoesModo=(nomes,m)=>`<label class="chk"><input type="radio" name="modo" value="1" ${m?'checked':''}> Mesclar com ${escH(nomes)}: as aulas dos dois na mesma semana, dividindo o tempo</label><label class="chk"><input type="radio" name="modo" value="0" ${m?'':'checked'}> Individual: cada concurso no seu cronograma, com o tempo todo</label>`;
/* a agenda mostra só aulas (e as revisões, que vêm à parte): sem bloco de questões nem de simulado */
const naAgenda=x=>x.tipo!=='Questões'&&!x.rev;
function itensTela(){const eu=ativo();if(!junto())return eu.plano.itens.map((x,i)=>({x,i})).filter(o=>naAgenda(o.x));
const cs=comPlano().sort((a,b)=>(b.id===eu.id)-(a.id===eu.id)),tem=cs.map(c=>new Set(c.plano.itens.concat(c.plano.sobra||[]).filter(x=>!x.rev).map(chaveBloco))),m=new Map();
cs.forEach(c=>{const n={};c.plano.itens.forEach((x,i)=>{let k;if(x.rev){const b=x.data+'|'+x.tipo;n[b]=(n[b]||0)+1;k=b+'|'+n[b]}else k=chaveBloco(x);
if(m.has(k))return;const de=x.rev?[]:cs.filter((o,j)=>tem[j].has(k));
m.set(k,{x,i,id:c.id,de:x.rev?'':de.length>1?(de.length===cs.length?'Comum a todos':'Comum: '+de.map(curto).join(' e ')):curto(c)})})});
return[...m.values()].filter(o=>naAgenda(o.x)).sort((a,b)=>a.x.data<b.x.data?-1:a.x.data>b.x.data?1:0)}
/* andamento: quantas questões de cada tópico já foram respondidas, e se a aula e o tópico foram marcados */
const qtd=t=>{const f=Object.keys(pega(TOPICOS[t].chave,{}).r||{}).length,n=TOPICOS[t].questoes.length;return{f:Math.min(f,n),n,falta:Math.max(0,n-f)}};
const selo=t=>{const q=qtd(t);return q.falta?`<small class="falta">⚠️ faltam ${q.falta} de ${q.n} questões</small>`:`<small class="tudo">✔ ${q.n} questões respondidas</small>`};
let abaPlano='agenda',filtroEd='todos';
const abertasEd=new Set();
const abas=()=>`<div class="abas"><button class="opt${abaPlano==='agenda'?' on':''}" data-aba="agenda">📅 Agenda</button><button class="opt${abaPlano==='andamento'?' on':''}" data-aba="andamento">✅ Andamento do edital</button></div>`;
function ligaAbas(){$('#home').querySelectorAll('[data-aba]').forEach(b=>b.onclick=()=>{abaPlano=b.dataset.aba;verPlano()})}
const planosVistos=()=>junto()?comPlano():[ativo()];
function topicosDoEdital(){const m=new Map();planosVistos().forEach(c=>c.plano.itens.concat(c.plano.sobra||[]).forEach(x=>{if(!x.t)return;
let a=m.get(x.t);if(!a)m.set(x.t,a={t:x.t,d:x.d,blocos:{},de:new Set()});a.de.add(c.id);if(x.feito)a.blocos[x.tipo]=1}));
return[...m.values()].map(a=>({...a,aula:!!a.blocos['Teoria e mapa'],fim:!!a.blocos['Teoria e mapa'],...qtd(a.t)}))}
/* marca (ou desmarca) os blocos do tópico em todos os cronogramas que têm o tópico */
function marcaTopico(t,tipos,v){if(tipos.includes('Teoria e mapa'))anotaAula(t,v);const l=salvos(),hj=chaveDia();l.forEach(c=>{if(!c.plano)return;const s=c.plano.sobra||[];
tipos.forEach(tipo=>{let achou=false;c.plano.itens.forEach(x=>{if(x.t===t&&x.tipo===tipo){x.feito=v;achou=true}});
const j=s.findIndex(x=>x.t===t&&x.tipo===tipo);if(v&&!achou&&j>=0){c.plano.itens.push({...s[j],data:hj,feito:true});s.splice(j,1)}else if(v&&!achou&&c.plano.itens.concat(s).some(x=>x.t===t))c.plano.itens.push({t,d:discDe(t),tipo,data:hj,feito:true})})});guarda('concursos_v1',l)}
/* aula já vista e questões ainda por fazer: fica à vista até zerar */
/* revisões espaçadas: 7, 15, 30, 45 dias e depois de 15 em 15 até a prova */
const PRAZOS=[7,15,30,45,60,75,90,105,120];
const somaDias=(k,n)=>{const d=dataDe(k);d.setDate(d.getDate()+n);return chaveDia(d)};
const lerRev=()=>pega('revisoes_v1',{});
function anotaAula(t,v){const r=lerRev();if(v){if(!r[t])r[t]={em:chaveDia(),ok:{}}}else delete r[t];guarda('revisoes_v1',r)}
/* aulas marcadas antes de existirem as revisões entram com a data do bloco */
function completaRev(){const r=lerRev(),hj=chaveDia();let mudou=false;comPlano().forEach(c=>c.plano.itens.forEach(x=>{if(x.t&&x.feito&&x.tipo==='Teoria e mapa'&&!r[x.t]){r[x.t]={em:x.data<hj?x.data:hj,ok:{}};mudou=true}}));if(mudou)guarda('revisoes_v1',r)}
/* o que aparece no cronograma, por dia; atrasadas do mesmo assunto viram uma só, em Hoje */
function revisoesPorDia(){completaRev();const r=lerRev(),hj=chaveDia(),dias={},l=topicosDoEdital(),fim=planosVistos().map(c=>c.plano.prova||'').sort().pop();
const F=folgas(),poe=(k,o)=>{while(!o.feita&&F.has(k))k=somaDias(k,1);(dias[k]=dias[k]||[]).push(o)};
/* aula ainda não marcada: as revisões já aparecem, contadas do dia planejado */
const plano=new Map();planosVistos().forEach(c=>c.plano.itens.forEach(x=>{if(x.t&&!x.feito&&x.tipo==='Teoria e mapa'&&(!plano.has(x.t)||x.data<plano.get(x.t)))plano.set(x.t,x.data)}));
l.forEach(a=>{const v=r[a.t];if(!v){const em=plano.get(a.t);if(em)PRAZOS.forEach(n=>{const q=somaDias(em,n);if(!fim||q<fim)poe(q,{a,n,q,prevista:true})});return}const vencidas=PRAZOS.filter(n=>!v.ok[n]&&somaDias(v.em,n)<=hj);
PRAZOS.forEach(n=>{const q=somaDias(v.em,n);if(v.ok[n]){if(v.ok[n]>=hj)poe(v.ok[n],{a,n,q,feita:true});return}
if(vencidas.includes(n)){if(n===vencidas[vencidas.length-1])poe(hj,{a,n,q})}else if(!fim||q<fim)poe(q,{a,n,q})})});return dias}
function linhaRev({a,n,q,feita,prevista}){const hj=chaveDia();return`<div class="item rv${feita?' feito':''}"><input type="checkbox" data-rv="${a.t}" data-n7="${n}" ${feita?'checked':''} ${!feita&&(prevista||q>hj)?'disabled':''} aria-label="Revisão feita"><div data-abre="${a.t}"><b>🔁 ${escH(DISC[a.d].nomes[DISC[a.d].ids.indexOf(a.t)])}</b><small>Revisão de ${n} dias · ${escH(nomeDisc(a.d))}${!feita&&q<hj?' · atrasada, era '+br(q):''}</small></div><em>revisão</em></div>`}
function marcaRev(t,n,v){const r=lerRev(),x=r[t];if(!x)return;if(v)PRAZOS.filter(p=>p<=n&&!x.ok[p]&&somaDias(x.em,p)<=chaveDia()).forEach(p=>x.ok[p]=chaveDia());else delete x.ok[n];guarda('revisoes_v1',r)}
function ligaRev(redesenha){$('#home').querySelectorAll('[data-rv]').forEach(c=>c.onchange=()=>{marcaRev(+c.dataset.rv,+c.dataset.n7,c.checked);redesenha()});
$('#home').querySelectorAll('[data-abre]').forEach(d=>d.onclick=()=>{const n=+d.dataset.abre;history.pushState(null,'','#t'+n);abrir(n);aba('rev')})}
const resumoRev=t=>{const v=lerRev()[t];if(!v)return'';const feitas=PRAZOS.filter(n=>v.ok[n]).length,prox=PRAZOS.filter(n=>!v.ok[n]).slice(0,3);return`<small>Revisões${feitas?` (${feitas} feitas)`:''}: ${prox.map(n=>`${n}d ${br(somaDias(v.em,n))}`).join(' · ')}</small>`};
/* calendário: dias em que não vai estudar; o cronograma é redistribuído na hora */
let mesCal='',calAberto=false;
function marcaFolga(k,v){const hj=chaveDia(),F=folgas();v?F.add(k):F.delete(k);guarda('folgas_v1',[...F].filter(d=>d>=hj).sort());aplica()}
function calendario(){const hj=chaveDia(),F=folgas(),m=mesCal||hj.slice(0,7),[a,n]=m.split('-').map(Number),ini=new Date(a,n-1,1).getDay(),tot=new Date(a,n,0).getDate();
const nome=dataDe(m+'-01').toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
let g=['D','S','T','Q','Q','S','S'].map(x=>`<small>${x}</small>`).join('')+'<span></span>'.repeat(ini);
for(let d=1;d<=tot;d++){const k=m+'-'+String(d).padStart(2,'0');g+=`<button type="button" data-folga="${k}" class="${F.has(k)?'folga':''}${k===hj?' hoje':''}" ${k<hj?'disabled':''} aria-pressed="${F.has(k)}">${d}</button>`}
return`<button class="opt" data-folgahoje>${F.has(hj)?'↩️ Voltar a estudar hoje':'🛌 Hoje não vou estudar'}</button>
<details class="card" id="cal" ${calAberto?'open':''}><summary>🗓️ Dias sem aula${F.size?` (${[...F].filter(d=>d>=hj).length})`:''}</summary><p class="mu">Toque no dia em que não vai estudar. Toque de novo para desfazer.</p>
<div class="lin"><button type="button" class="pl" data-mes="-1" ${m<=hj.slice(0,7)?'disabled':''}>‹</button><b>${nome}</b><button type="button" class="pl" data-mes="1">›</button></div><div class="cal">${g}</div></details>`}
function ligaCalendario(redesenha){const q=s=>$('#home').querySelectorAll(s);
if($('#cal'))$('#cal').ontoggle=e=>calAberto=e.target.open;
q('[data-folga]').forEach(b=>b.onclick=()=>{calAberto=true;marcaFolga(b.dataset.folga,!b.classList.contains('folga'));redesenha()});
q('[data-folgahoje]').forEach(b=>b.onclick=()=>{marcaFolga(chaveDia(),!folgas().has(chaveDia()));redesenha()});
q('[data-mes]').forEach(b=>b.onclick=()=>{const [a,n]=(mesCal||chaveDia().slice(0,7)).split('-').map(Number),d=new Date(a,n-1+ +b.dataset.mes,1);mesCal=chaveDia(d).slice(0,7);calAberto=true;redesenha()})}
function cartaoPendentes(){const l=topicosDoEdital().filter(x=>x.aula&&x.falta);if(!l.length)return'';
return`<h2>📝 Aula vista, questões para fazer (${l.length})</h2><div class="card lista">${l.map(x=>`<div class="topico"><div data-n="${x.t}"><b>${escH(DISC[x.d].nomes[DISC[x.d].ids.indexOf(x.t)])}</b><small>${escH(nomeDisc(x.d))}</small>${selo(x.t)}</div></div>`).join('')}</div>`}
function verAndamento(){completaRev();const l=topicosDoEdital(),vistos=planosVistos(),soma=k=>l.reduce((a,x)=>a+x[k],0),fim=l.filter(x=>x.fim).length,f=soma('f'),n=soma('n');
const barra=(rot,a,b)=>`<div class="lin"><b>${rot}</b><span>${a} de ${b}</span></div><div class="barra"><i style="width:${pct(a,b)}%;background:var(--ok)"></i></div>`;
const passa=x=>filtroEd==='questao'?x.falta>0:filtroEd==='aberto'?!x.fim:true;
const grupos=new Map();l.slice().sort((a,b)=>posTopico(a.t)-posTopico(b.t)).forEach(x=>{let g=nomeDisc(x.d);if(g==='Conhecimentos Específicos'&&vistos.length>1&&x.de.size===1)g+=' · '+curto(vistos.find(c=>x.de.has(c.id)));(grupos.get(g)||grupos.set(g,[]).get(g)).push(x)});
const ordem=[...grupos].sort((a,b)=>a[0].startsWith('Conhecimentos Específicos')-b[0].startsWith('Conhecimentos Específicos'));
const dono=x=>vistos.length<2?'':x.de.size>1?'Comum aos dois':curto(vistos.find(c=>x.de.has(c.id)));
const item=x=>`<div class="topico"><div data-n="${x.t}"><b>${x.fim?'✅':x.f?'🟨':'⬜'} ${escH(DISC[x.d].nomes[DISC[x.d].ids.indexOf(x.t)])}</b>${dono(x)?`<small>${escH(dono(x))}</small>`:''}${selo(x.t)}${resumoRev(x.t)}<div class="barra"><i style="width:${pct(x.f,x.n)}%;background:var(--ok)"></i></div></div>
<div class="marcas"><label><input type="checkbox" data-aula="${x.t}" ${x.aula?'checked':''}> Aula assistida</label></div></div>`;
$('#home').innerHTML=seletor()+abas()+`<div class="card">${barra('Tópicos concluídos',fim,l.length)}${barra('Questões respondidas',f,n)}</div>
<div class="filtros">${[['todos','Todos'],['questao','Faltam questões'],['aberto','Não concluídos']].map(([v,r])=>`<button class="pl${filtroEd===v?' on':''}" data-filtro="${v}">${r}</button>`).join('')}</div>`+
(ordem.map(([g,t])=>{const v=t.filter(passa);const k=t.filter(x=>x.fim).length;return v.length?`<details class="card pasta" data-g="${escH(g)}"${abertasEd.has(g)?' open':''}><summary>${k===t.length?'✅ ':''}${escH(g)}<small>${k} de ${t.length} concluídos</small><div class="barra"><i style="width:${pct(k,t.length)}%;background:var(--ok)"></i></div></summary><div class="lista">${v.map(item).join('')}</div></details>`:''}).join('')||'<div class="card">Nada pendente neste filtro.</div>');
ligaSeletor(verPlano);ligaAbas();liga();
$('#home').querySelectorAll('details.pasta').forEach(d=>d.ontoggle=()=>{d.open?abertasEd.add(d.dataset.g):abertasEd.delete(d.dataset.g)});
const refaz=()=>{const y=scrollY;verPlano();scrollTo(0,y)};
$('#home').querySelectorAll('[data-aula]').forEach(c=>c.onchange=()=>{marcaTopico(+c.dataset.aula,['Teoria e mapa'],c.checked);refaz()});
$('#home').querySelectorAll('[data-filtro]').forEach(b=>b.onclick=()=>{filtroEd=b.dataset.filtro;refaz()})}
function linhaPlano({x,i,id,de}){const vale=de===undefined?tambemEm(x):[],sub=(de?de+' · ':'')+(x.t?nomeDisc(x.d):x.nome?x.tipo:'')+(vale.length?' · vale para '+(vale.length+1)+' concursos':'');
return`<div class="item${x.feito?' feito':''}"><input type="checkbox" data-ok="${i}" data-c="${escH(id||ativo().id)}" ${x.feito?'checked':''} aria-label="Marcar como feito"><div ${x.t?`data-n="${x.t}"`:x.rev?'data-h="erros"':''}><b>${escH(nomeItem(x))}</b>${sub?`<small>${escH(sub)}</small>`:''}${x.t&&x.feito?selo(x.t):''}</div><em>30 min</em></div>`}
function ligaPlano(redesenha){liga();$('#home').querySelectorAll('[data-ok]').forEach(c=>c.onchange=()=>{marcaBloco(c.dataset.c,+c.dataset.ok,c.checked);redesenha()})}
function resumoHoje(){prepara();const p=crono();if(!p&&ativo())return`<button class="chamada" data-h="plano"><b>Monte seu cronograma</b><span>Organize os dias até a prova deste concurso →</span></button>`;if(!p)return`<button class="chamada" data-h="plano"><b>Tem um edital?</b><span>Envie e receba seu cronograma de estudos pronto →</span></button>`;
const hj=chaveDia(),t=itensTela(),l=t.filter(o=>o.x.data===hj),atr=t.filter(o=>!o.x.rev&&!o.x.feito&&o.x.data<hj).length;
const rv=revisoesPorDia()[hj]||[];
return cartaoPendentes()+`<h2>Hoje no seu cronograma</h2><div class="card lista">${l.length||rv.length?l.map(linhaPlano).join('')+rv.map(linhaRev).join(''):folgas().has(hj)?'<p class="mu">Hoje você marcou que não vai estudar.</p>':'<p class="mu">Hoje está livre.</p>'}</div>${junto()?'':notaOutros(hj)}${atr?`<button class="opt" data-h="plano">⚠️ ${atr} bloco(s) atrasado(s). Reorganizar</button>`:''}`}
function verPlano(){prepara();const p=crono();if(rascunho)return verConfere();if(!p){verEnvio();$('#home').insertAdjacentHTML('afterbegin',seletor()+(ativo()?'<button class="opt on" id="doconc">📅 Montar cronograma deste concurso</button><h2>Ou envie outro edital</h2>':''));ligaSeletor(verPlano);if($('#doconc'))$('#doconc').onclick=cronogramaDoConcurso;return}
const hj=chaveDia(),t=itensTela(),uteis=t.map(o=>o.x).filter(x=>!x.rev),ok=uteis.filter(x=>x.feito).length,atr=uteis.filter(x=>!x.feito&&x.data<hj).length;
const falta=p.prova?Math.round((dataDe(p.prova)-dataDe(hj))/864e5):null;
tela('plano','Meu cronograma',junto()?comPlano().map(curto).join(' + '):p.nome,`<span class="pl">${falta===null?'sem data de prova':falta>0?'⏳ '+falta+' dias para a prova':'prova já passou'}</span><span class="pl ok">✔ ${ok} de ${uteis.length}</span>`);
const dias={};t.forEach(o=>{if(o.x.data>=hj)(dias[o.x.data]=dias[o.x.data]||[]).push(o)});const rv=revisoesPorDia(),ks=[...new Set(Object.keys(dias).concat(Object.keys(rv)))].sort();
if(abaPlano==='andamento')return verAndamento();
$('#home').innerHTML=abas()+`<div class="card"><div class="lin"><b>${junto()?'Editais cumpridos':'Edital cumprido'}</b><span>${pct(ok,uteis.length)}%</span></div><div class="barra"><i style="width:${pct(ok,uteis.length)}%;background:var(--ok)"></i></div></div>
${cartaoPendentes()}
${varios()?`<div class="card"><b>Como estudar</b>${opcoesModo(comPlano().filter(c=>c.id!==ativo().id).map(curto).join(' e '),mesclar())}</div>`:''}
${cartaoEncaixe(comPlano().filter(c=>mesclar()||c.id===ativo().id).map(paraEncaixe),meuTempo())}
<details class="card"><summary>⏱️ Meu tempo total por dia</summary><p class="mu">Minutos somando todos os concursos.</p>${camposTempo(meuTempo())}<button class="opt on" id="salvatempo">Salvar e redistribuir</button></details>
${REORG?`<div class="card">🔄 ${REORG} bloco(s) que ficaram para trás foram passados para os próximos dias.</div>`:''}<button class="opt" id="reorg">🔄 Atualizar cronograma</button>${calendario()}
${ks.slice(0,verDias).map(k=>`<h2>${k===hj?'Hoje':DIAS_S[dataDe(k).getDay()]} · ${br(k)}</h2><div class="card lista">${(dias[k]||[]).map(linhaPlano).join('')+(rv[k]||[]).map(linhaRev).join('')}</div>${junto()?'':notaOutros(k)}`).join('')||'<div class="card">Não há mais dias no cronograma.</div>'}
${ks.length>verDias?'<button class="opt" id="mais">Ver mais dias</button>':''}<button class="opt" id="renomeia">✏️ Mudar o nome do concurso</button><button class="opt" id="apaga">Apagar este cronograma</button><button class="opt" id="outroed">📄 Enviar outro edital</button>`;
$('#renomeia').onclick=()=>{const b=$('#renomeia');if(FIXOS.some(f=>f.id===ativo().id)){b.textContent='Este concurso já vem com o nome oficial';return}
b.insertAdjacentHTML('afterend',`<div class="card"><input type="text" id="novonome" value="${escH(ativo().nome)}" aria-label="Novo nome"><button class="opt on" id="salvanome">Salvar o nome</button></div>`);b.remove();
$('#salvanome').onclick=()=>{renomeia($('#novonome').value.trim());verPlano();scrollTo(0,0)}};
$('#outroed').onclick=()=>{verEnvio();scrollTo(0,0)};
$('#home').insertAdjacentHTML('afterbegin',seletor());ligaSeletor(verPlano);ligaAbas();
ligaPlano(()=>{const y=scrollY;verPlano();scrollTo(0,y)});ligaRev(()=>{const y=scrollY;verPlano();scrollTo(0,y)});ligaCalendario(()=>{const y=scrollY;verPlano();scrollTo(0,y)});
if($('#mais'))$('#mais').onclick=()=>{const y=scrollY;verDias+=14;verPlano();scrollTo(0,y)};
$('#home').querySelectorAll('[name=modo]').forEach(b=>b.onchange=()=>{guarda('junto_v1',+b.value);aplica();verDias=14;verPlano()});
$('#reorg').onclick=()=>{aplica();verPlano();$('#reorg').textContent='✔ Cronograma atualizado'};
$('#salvatempo').onclick=()=>{const h=lerTempo();if(!Object.values(h).some(v=>v>=30))return;guarda('tempo_v1',h);aplica();verPlano();scrollTo(0,0)};
$('#apaga').onclick=()=>{if($('#apaga').dataset.c){const id=ativo().id;guarda('concursos_v1',FIXOS.some(f=>f.id===id)?salvos().map(x=>x.id===id?{...x,plano:null}:x):salvos().filter(x=>x.id!==id));aplica();verPlano()}else{$('#apaga').dataset.c=1;$('#apaga').textContent='Toque de novo para apagar o cronograma'}}}
/* dá ao cronograma o nome do cargo e do município, e não o do arquivo */
function nomeDoEdital(txt,pedido,reserva){const t=limpaMd(txt),s=estrutura(t)||[];
let cargos=[...new Set(s.filter(h=>h.cargo).map(h=>h.nome))];
if(cargos.length>1){const l=String(pedido||'').split(/[,;\n]+/).flatMap(x=>achaCargos(cargos,x));cargos=[...new Set(l)]}
const cargo=cargos.length===1?cargos[0].toLowerCase().replace(/(^|[\s(/-])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase()).replace(/ (De|Da|Do|Das|Dos|E) /g,m=>m.toLowerCase()):'';
const cidade=/itaitinga/i.test(t)?'Itaitinga':'',ano=(dataProva(t)||'').slice(0,4);
if(!cargo)return reserva||cidade||'Meu concurso';
return(cidade?cidade+(ano==='2027'?' 2026':'')+' · ':'')+cargo}
function renomeia(nome){const c=ativo();if(!c||!nome)return;mudaConcurso(c.id,{nome,...(c.plano?{plano:{...c.plano,nome}}:{})})}
function verEnvio(){tela('plano','Meu edital','Cronograma automático','<span class="pl">Envie o edital e eu monto os dias</span>');
$('#home').innerHTML=`<div class="card"><b>🔎 Buscar edital antigo</b><p class="mu">Abre a busca na internet já pronta. Baixe o PDF e envie aqui embaixo.</p><input type="text" id="bc" placeholder="Concurso ou órgão (ex.: Prefeitura de Itaitinga)" aria-label="Concurso ou órgão"><input type="text" id="bg" placeholder="Cargo (opcional)" aria-label="Cargo"><input type="text" id="ba" inputmode="numeric" maxlength="4" placeholder="Ano (opcional)" aria-label="Ano"><a class="opt on" id="bpdf" target="_blank" rel="noopener">Buscar o PDF</a><a class="opt" id="bpag" target="_blank" rel="noopener">Não achou? Buscar em páginas</a><p class="mu" id="bav"></p></div><div class="card"><b>O que você quer que eu busque?</b><p class="mu">Separe por vírgula: cargo, matérias, data da prova, salário, vagas, inscrição. Vazio = o edital todo.</p><input type="text" id="busca" placeholder="Ex.: Agente Administrativo, informática, data da prova"></div>
<label class="solta"><span>📄</span><b>Escolher o arquivo do edital</b><small>.md, .pdf ou .txt, lido no seu aparelho</small><input type="file" id="arq" accept=".md,.markdown,.txt,.pdf,text/markdown,text/plain,application/pdf" hidden></label>
<p class="mu" id="aviso"></p><h2>Ou cole o texto</h2><div class="card"><p class="mu">O melhor resultado é colar só o <b>conteúdo programático do seu cargo</b>. Edital com vários cargos mistura as matérias.</p><textarea id="txt" rows="7" placeholder="Língua Portuguesa: interpretação de textos, ortografia..."></textarea><button class="opt on" id="ler">Ler o conteúdo</button></div>`;
const monta=()=>{const c=$('#bc').value.trim(),q=['"edital" "conteúdo programático" inscrições concurso',c,$('#bg').value.trim(),$('#ba').value.trim(),'-intitle:prova -intitle:provas -intitle:gabarito'].filter(Boolean).join(' ');[['#bpdf',q+' filetype:pdf'],['#bpag',q]].forEach(([i,x])=>c?$(i).href='https://www.google.com/search?q='+encodeURIComponent(x):$(i).removeAttribute('href'))};
['#bc','#bg','#ba'].forEach(i=>$(i).oninput=()=>{$('#bav').textContent='';monta()});['#bpdf','#bpag'].forEach(i=>$(i).onclick=()=>{if(!$('#bc').value.trim())$('#bav').textContent='Escreva o concurso ou o órgão primeiro.'});
const usa=(t,nome,pedido=$('#busca').value)=>{if(t.replace(/\s/g,'').length<40){$('#aviso').textContent='Não achei texto suficiente. Se o PDF for foto ou escaneado, cole o texto abaixo.';return}
const r=lerEdital(t,pedido);if(!Object.keys(r.achou).length&&!r.fora.length&&!r.infos.some(x=>x.achados.length)){$('#aviso').textContent='Não reconheci nenhuma matéria. Confira se o trecho tem o conteúdo programático.';return}rascunho={...r,ler:c=>usa(t,nome,c),nome:nomeDoEdital(t,pedido,nome)};if(/itaitinga/i.test(t)&&r.prova==='2027-03-20'&&!/acs|comunit/i.test(pedido))rascunho.concurso='itaitinga-ace';verConfere()};
$('#ler').onclick=()=>usa($('#txt').value,'');
$('#arq').onchange=async e=>{const f=e.target.files[0];if(!f)return;const av=$('#aviso');av.textContent='Lendo o edital...';
try{usa(/\.pdf$/i.test(f.name)||f.type==='application/pdf'?await textoPdf(f):await f.text(),f.name.replace(/\.(pdf|txt|md|markdown)$/i,''))}catch(x){av.textContent='Não consegui ler esse arquivo. Cole o texto abaixo.'}}}
function verConfere(){const r=rascunho;if(r.soInfo){tela('plano','O que achei',r.nome,'');
$('#home').innerHTML=r.infos.map(x=>`<div class="card"><b>${escH(x.nome)}</b>${x.achados.length?x.achados.map(a=>`<p class="mu">${escH(a)}</p>`).join(''):'<p class="mu">Não achei no arquivo.</p>'}</div>`).join('')+(r.cargos&&r.cargos.length>1?`<h2>Quer montar o cronograma? Toque no seu cargo</h2>${r.cargos.map((c,i)=>`<button class="opt" data-cargo="${i}">${escH(c)}</button>`).join('')}`:'')+'<button class="opt on" id="volta">Fazer outra busca</button>';
document.querySelectorAll('[data-cargo]').forEach(b=>b.onclick=()=>r.ler(r.cargos[+b.dataset.cargo]));
$('#volta').onclick=()=>{rascunho=null;verPlano()};return}tela('plano','Confira o que li','Antes de montar',`<span class="pl">${Object.keys(r.achou).length} matérias no guia</span>`);
prepara();const hz=meuTempo(),forte=[0,4,10],antigo=r.concurso&&comPlano().find(c=>c.id===r.concurso);
$('#home').innerHTML=`${r.avisos.map(a=>`<div class="card warn">${escH(a)}</div>`).join('')}
${r.infos.length?`<h2>O que você pediu</h2>${r.infos.map(x=>`<div class="card"><b>${escH(x.nome)}</b>${x.achados.length?x.achados.map(a=>`<p class="mu">${escH(a)}</p>`).join(''):'<p class="mu">Não achei no arquivo.</p>'}</div>`).join('')}`:''}
${r.fora.length||r.assuntos.length?`<div class="card warn"><b>⚠️ Não está no app</b>${r.fora.length?`<p>Matérias: ${r.fora.map(escH).join(', ')}</p>`:''}${r.assuntos.length?`<details><summary>${r.assuntos.length} assunto(s) que não reconheci (confira)</summary><p class="mu">${r.assuntos.map(escH).join('<br>')}</p></details>`:''}<button class="opt on" id="pede">Copiar pedido de inclusão</button><textarea id="pedido" rows="6" hidden readonly></textarea></div>`:''}
<p class="mu">Marque só o que está no conteúdo do seu cargo. A leitura é por palavras-chave e pode errar.</p>
${DISC.map((d,i)=>{const on=r.achou[i];return`<details class="card mat"${on?'':' data-fora'}><summary>${ICO[i]} ${d.nome} <small class="mu" id="q${i}"></small></summary>
${r.tops['todos'+i]?'<p class="mu">O edital cita a matéria sem detalhar os assuntos, então marquei todos.</p>':''}
<p><label>Peso na prova <select data-p="${i}"><option value="1">baixo</option><option value="2"${forte.includes(i)?'':' selected'}>médio</option><option value="3"${forte.includes(i)?' selected':''}>alto</option></select></label></p>
${d.ids.map((id,j)=>`<label class="chk"><input type="checkbox" data-t="${id}" data-d="${i}" ${r.tops[id]?'checked':''}> ${d.nomes[j]}</label>`).join('')}</details>`}).join('')}
<h2>Incluir no cronograma com material seu</h2><div class="card">${r.fora.map(f=>`<label class="chk"><input type="checkbox" data-f="${escH(f)}" ${'checked'}> ${f}</label>`).join('')}<p class="mu">Outra? Escreva (separe por vírgula):</p><input type="text" id="outra"></div>
<h2>Nome do concurso</h2><div class="card"><input type="text" id="nomec" value="${escH(r.nome)}" aria-label="Nome do concurso"></div>
${comPlano().some(c=>c.id!==r.concurso)?`<h2>Como montar</h2><div class="card">${opcoesModo(comPlano().filter(c=>c.id!==r.concurso).map(curto).join(' e '),mesclar())}</div>`:''}
<h2>Seu tempo</h2><div class="card"><label class="chk">Data da prova <input type="date" id="prova" value="${r.prova}" min="${chaveDia()}"></label><p class="mu">Sem data, o cronograma vai até acabar o conteúdo. Seu tempo <b>total</b> de estudo por dia, em minutos, somando todos os concursos:</p>
${camposTempo(hz)}</div><div id="encaixe"></div>
<p class="mu" id="aviso"></p><button class="opt on" id="monta">Montar meu cronograma</button><button class="opt" id="cancela">Cancelar</button>`;
const conta=()=>DISC.forEach((d,i)=>$('#q'+i).textContent=`· ${document.querySelectorAll(`[data-d="${i}"][data-t]:checked`).length} de ${d.ids.length}`);conta();
const escolha=()=>{const q=x=>[...$('#home').querySelectorAll(x)],pesos={};q('[data-p]').forEach(e=>pesos[e.dataset.p]=+e.value);
const sel=q('[data-t]:checked').map(c=>+c.dataset.t),fora=q('[data-f]:checked').map(c=>c.dataset.f).concat($('#outra').value.split(',').map(x=>x.trim()).filter(Boolean));
return{sel,pesos,fora,horas:lerTempo(),prova:$('#prova').value}};
const candidato=e=>({id:r.concurso||'novo',nome:$('#nomec').value.trim()||r.nome,prova:e.prova,feitos:antigo?antigo.plano.itens.filter(x=>x.feito):[],fila:montaFila(e.sel,e.pesos,e.fora)});
const modo=()=>{const b=$('#home').querySelector('[name=modo]:checked');return b?+b.value:+mesclar()};
const vizinhos=()=>modo()?comPlano().filter(c=>c.id!==r.concurso).map(paraEncaixe):[];
const mostra=()=>{const e=escolha();$('#encaixe').innerHTML=e.sel.length||e.fora.length?cartaoEncaixe(vizinhos().concat(candidato(e)),e.horas):'';
const b=$('#monta');delete b.dataset.c;b.textContent='Montar meu cronograma'};
$('#home').querySelectorAll('input,select').forEach(c=>c.addEventListener('change',()=>{conta();mostra()}));mostra();
if($('#pede'))$('#pede').onclick=async()=>{const txt=`Claude, inclua no app Rumo à Aprovação (edital: ${r.nome}).\n${r.fora.length?'Matérias que faltam: '+r.fora.join('; ')+'\n':''}${r.assuntos.length?'Assuntos para conferir: '+r.assuntos.join('; '):''}`;
try{await navigator.clipboard.writeText(txt);$('#pede').textContent='Copiado. Agora cole na conversa com o Claude'}catch(e){const a=$('#pedido');a.hidden=false;a.value=txt;a.select();$('#pede').textContent='Copie o texto abaixo'}};
$('#cancela').onclick=()=>{rascunho=null;verPlano()};
$('#monta').onclick=()=>{const e=escolha(),{sel,fora,horas,prova}=e;
if(!sel.length&&!fora.length){$('#aviso').textContent='Marque pelo menos um assunto.';return}
if(!Object.values(horas).some(h=>h>=30)){$('#aviso').textContent='Coloque pelo menos 30 minutos em algum dia.';return}
if($('#nomec').value.trim())r.nome=$('#nomec').value.trim();
const novo=candidato(e),outros=vizinhos(),bt=$('#monta');
if(!bt.dataset.c&&simula(outros.concat(novo),horas).faltam){bt.dataset.c=1;bt.textContent='Não cabe tudo. Toque de novo para montar assim mesmo';return}
const id=r.concurso||'c'+Date.now(),dados={plano:{nome:r.nome,prova,horas,itens:novo.feitos,sobra:novo.fila}};
if(!FIXOS.some(f=>f.id===id))Object.assign(dados,{nome:r.nome,prova,topicos:sel,fora});mudaConcurso(id,dados);guarda('tempo_v1',horas);guarda('junto_v1',modo());aplica();guarda('ativo_v1',id);rascunho=null;verDias=14;verPlano();scrollTo(0,0)}}

;
/* ---------- concursos: cada um com seus tópicos, seu cronograma e seu progresso ---------- */
const FIXOS=[{id:'itaitinga-ace',nome:'Itaitinga 2026 · Agente de Endemias (ACE)',prova:'2027-03-20',
topicos:[1301,1302,1303,1304,1305,1306,1307,1308,1,2,3,4,5,6,10,11,12,13,14,15,101,102,103,104,105,106,109,110,111,112,201,204,208,210,212,215,216,401,402,403,404,405,406,901,1101,1102,1103,1104,1105,1106,1107,1108,1109,1110,1111,1112],
fora:[]},
{id:'itaitinga-analista',nome:'Itaitinga 2026 · Analista Administrativo',prova:'2027-03-21',
topicos:[1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,101,102,103,104,106,109,110,113,114,202,204,205,206,215,702,703,706,707,1301,1302,1303,1304,1305,1306,1307,1308,1402,1501,1502,1503,1504,1505,1506,1507,1508,1509,1510,1511,1512,1513,1514],
fora:[]}];
function salvos(){let l=pega('concursos_v1',null);if(l)return l;l=[];const p=pega('plano_v1',null);
if(p){const todos=p.itens.concat(p.sobra||[]);l.push({id:p.prova==='2027-03-20'?'itaitinga-ace':'meu-edital',nome:p.nome,prova:p.prova,topicos:[...new Set(todos.filter(x=>x.t).map(x=>x.t))],fora:[...new Set(todos.filter(x=>x.nome).map(x=>x.nome))],plano:p})}
guarda('concursos_v1',l);return l}
function arruma(l){let mudou=false;l.forEach(c=>{if((c.nome==='Edital colado'||/^edital.*tecnico administrativo/i.test(c.nome||''))&&(c.topicos||[]).includes(1401)){c.nome='Itaitinga 2026 · Técnico Administrativo';if(c.plano)c.plano.nome=c.nome;mudou=true}});if(mudou)guarda('concursos_v1',l);return l}
/* concurso de fábrica só aparece para quem já usa ou enviou o edital; quem já tinha o seu continua vendo (roda uma vez) */
function migraFixo(l){if(pega('fixo_v2',0))return l;guarda('fixo_v2',1);if(l.some(x=>(x.topicos||[]).includes(1401)||x.plano)&&!l.some(x=>x.id==='itaitinga-ace')){l.push({id:'itaitinga-ace'});guarda('concursos_v1',l)}return l}
function concursos(){const l=migraFixo(arruma(salvos()));return FIXOS.filter(f=>l.some(x=>x.id===f.id)).map(f=>({...l.find(x=>x.id===f.id),...f})).concat(l.filter(x=>!FIXOS.some(f=>f.id===x.id)))}
const ativo=()=>{const id=pega('ativo_v1','itaitinga-ace');return id==='todos'?null:concursos().find(c=>c.id===id)||concursos()[0]};
function mudaConcurso(id,dados){const l=salvos();let c=l.find(x=>x.id===id);if(!c)l.push(c={id});Object.assign(c,dados);guarda('concursos_v1',l)}
const noConcurso=id=>{const c=ativo();return!c||c.topicos.includes(id)};
const diasPara=k=>Math.round((dataDe(k)-dataDe(chaveDia()))/864e5);
function seletor(){const c=ativo();return`<div class="card"><label class="mu">Concurso<select id="qual" style="width:100%;margin-top:4px">${concursos().map(x=>`<option value="${escH(x.id)}"${c&&c.id===x.id?' selected':''}>${escH(x.nome)}</option>`).join('')}<option value="todos"${c?'':' selected'}>Todos os assuntos do app</option></select></label></div>`}
function ligaSeletor(redesenha){if($('#qual'))$('#qual').onchange=e=>{guarda('ativo_v1',e.target.value);rascunho=null;verDias=14;redesenha()}}
/* concluído = aula assistida; começado = já respondeu questão, mas não marcou a aula */
const situacao=(t,C=concluidos())=>C.has(t.id)?2:t.feitas?1:0;
function cartaoConcurso(){const c=ativo();if(!c)return'';const l=numeros().flatMap(d=>d.tops),C=concluidos(),ok=l.filter(t=>situacao(t,C)===2).length,ab=l.filter(t=>situacao(t,C)===1).length;
const d=c.prova?diasPara(c.prova):null;
return`<div class="card"><div class="lin"><b>Seu progresso</b><span>${pct(ok,l.length)}%</span></div><div class="barra"><i style="width:${pct(ok,l.length)}%;background:var(--ok)"></i></div>
<p class="mu">${ok} tópico(s) concluído(s) · ${ab} começado(s) · ${l.length-ok-ab} sem começar${d===null?'':d>0?' · faltam '+d+' dias para a prova':''}</p>
<button class="opt on" data-h="concurso">📋 O que já estudei e o que falta</button><button class="opt" data-envia>📤 Enviar meu cronograma para uma IA</button></div>`}
function verConcurso(){const c=ativo();if(!c)return location.hash='inicio';const N=pastas().filter(d=>d.tops.length),l=N.flatMap(d=>d.tops);
tela('inicio',c.nome,'Meu concurso',`<span class="pl ok">✔ ${l.filter(t=>situacao(t)===2).length} concluídos</span><span class="pl">${l.filter(t=>situacao(t)===1).length} começados</span><span class="pl">${l.filter(t=>!situacao(t)).length} sem começar</span>`);
const item=t=>`<button class="lin" data-n="${t.id}"><span>${['⬜','🟨','✅'][situacao(t)]} ${t.nome}<br><small class="mu">${t.feitas?t.feitas+' de '+t.total+' questões · '+pct(t.certas,t.feitas)+'% de acerto':situacao(t)===2?'aula assistida · faltam as questões':'não comecei'}</small></span><b>▶</b></button>`;
$('#home').innerHTML=`<button class="opt" data-h="inicio">← Início</button><p class="mu">✅ aula assistida · 🟨 só fiz questões · ⬜ falta começar</p>`+
N.map(d=>`<h2>${d.ico} ${d.nome}</h2><p class="mu">${d.feitas} de ${d.total} questões</p>${d.tops.map(item).join('')}`).join('')+
(c.fora&&c.fora.length?`<h2>⚠️ Cai na prova e ainda não está no app</h2><div class="card warn">${c.fora.map(x=>`<p>${escH(x)}</p>`).join('')}</div>`:'');liga()}
/* leva os tópicos do concurso para a tela de montar o cronograma */
function cronogramaDoConcurso(){const c=ativo(),achou={},tops={};DISC.forEach((d,i)=>d.ids.forEach(id=>{if(c.topicos.includes(id)){achou[i]=true;tops[id]=true}}));
rascunho={concurso:c.id,nome:c.nome,prova:c.prova||'',achou,tops,fora:[],assuntos:[],infos:[],avisos:[]};verConfere()}

/* resumo em texto para colar no Muse (ou outra IA): o link do app sozinho abre sem o progresso, e senha não se passa */
function textoResumo(){const c=ativo(),p=c.plano,hj=chaveDia(),lim=chaveDia(diaAtras(-13)),br2=k=>k.split('-').reverse().join('/');
const nome=x=>x.t?`${nomeDisc(x.d)}: ${DISC[x.d].nomes[DISC[x.d].ids.indexOf(x.t)]} (${x.tipo})`:x.nome||x.tipo;
const L=['Este é o meu cronograma e o meu progresso de estudo. Não precisa abrir o app.',
'Pedido: procure no Gran a aula de cada assunto dos próximos dias e me mande os links, na ordem do cronograma. Se não encontrar alguma, diga qual, sem inventar link.','',
'Concurso: '+c.nome+(c.prova?' · prova em '+br2(c.prova):''),'Hoje: '+br2(hj),''];
if(p){const t=itensTela(),txt=o=>nome(o.x)+(o.de?' ['+o.de+']':''),atr=t.filter(o=>!o.x.rev&&!o.x.feito&&o.x.data<hj),prox=t.filter(o=>!o.x.feito&&o.x.data>=hj&&o.x.data<=lim);
if(atr.length)L.push('ATRASADOS:',...atr.map(o=>'- '+br2(o.x.data)+' · '+txt(o)),'');
L.push('PRÓXIMOS 14 DIAS:',...(prox.length?prox.map(o=>'- '+br2(o.x.data)+' · '+txt(o)):['- nada marcado']),'')}
else L.push('Ainda não montei o cronograma deste concurso no app.','');
L.push('PROGRESSO POR ASSUNTO (questões feitas e % de acerto):');
pastas().filter(d=>d.tops.length).forEach(d=>{L.push('',d.nome.toUpperCase());d.tops.forEach(t=>L.push('- '+t.nome+': '+(situacao(t)===2?'CONCLUÍDO (aula assistida) · ':'')+(t.feitas?t.feitas+' de '+t.total+', '+pct(t.certas,t.feitas)+'%':'não comecei')))});
return L.join('\n')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-envia]');if(!b)return;const t=textoResumo();
if(navigator.share){try{await navigator.share({title:'Meu cronograma de estudo',text:t});return}catch(x){if(x.name==='AbortError')return}}
try{await navigator.clipboard.writeText(t);b.textContent='✔ Copiado. Agora cole na conversa da IA.'}
catch(x){const a=document.createElement('textarea');a.value=t;a.rows=10;a.readOnly=true;a.style.width='100%';b.after(a);a.select();b.textContent='Copie o texto abaixo'}});

;
/* ---------- encaixe: um tempo de estudo só, dividido entre todos os concursos ---------- */
const chaveBloco=x=>(x.t?'t'+x.t:'n'+semAc(x.nome||'').trim())+'|'+x.tipo;
const comPlano=()=>concursos().filter(c=>c.plano);
function meuTempo(){const g=pega('tempo_v1',null);if(g)return g;const ps=comPlano(),h={};
for(let n=0;n<7;n++)h[n]=Math.max(0,...ps.map(c=>+(c.plano.horas||{})[n]||0));
if(!Object.values(h).some(v=>v>=30))[120,60,60,60,60,60,120].forEach((v,n)=>h[n]=v);return h}
const hm=min=>min<60?min+' min':Math.floor(min/60)+'h'+(min%60?String(min%60).padStart(2,'0'):'');
const semData=({data,...r})=>r;
const paraEncaixe=c=>({id:c.id,nome:c.plano.nome||c.nome,prova:c.plano.prova||'',feitos:c.plano.itens.filter(x=>x.feito),fila:c.plano.itens.filter(x=>!x.rev&&!x.feito).map(semData).concat(c.plano.sobra||[]).filter(x=>x.tipo!=='Questões')});
/* monta a agenda conjunta; modo 'junto' anda com todos ao mesmo tempo, 'urgente' faz primeiro a prova mais próxima */
const folgas=()=>new Set(pega('folgas_v1',[]));
function agenda(ps,horas,modo,usadosHoje){const folga=folgas();const d=new Date();d.setHours(12,0,0,0);const marcado=new Map(),revs=[],d0=new Date(d),credito=new Map();
const dist=p=>p.prova?Math.round((dataDe(p.prova)-d0)/864e5):0;
const reta=p=>{const t=dist(p);return t>21?Math.min(14,Math.round(t*.12)):0};
const ultima=Math.max(0,...ps.map(dist));
/* uma fila por disciplina, somando os concursos (o que é comum entra uma vez só) */
const filas=new Map(),donos=new Map(),maior=Math.max(0,...ps.map(p=>p.meus.length));
for(let j=0;j<maior;j++)ps.forEach(p=>{const x=p.meus[j];if(!x)return;const k=chaveBloco(x);if(!donos.has(k)){donos.set(k,[]);/* nos concursos de Itaitinga a fila é a mesma pasta que aparece em Matérias */
const disc=!x.t?'n'+x.nome:!/itaitinga/i.test(p.nome||'')?x.d:x.d===1||x.d===2?'rlm':x.d===0||x.d===13?x.d:'esp'+p.id;(filas.get(disc)||filas.set(disc,[]).get(disc)).push(k)}donos.get(k).push(p)});
/* o que é de um concurso só entra no lugar certo da matéria, não no fim */
const onde=k=>k[0]==='t'?posTopico(parseInt(k.slice(1))):1e9;filas.forEach(l=>l.sort((a,b)=>onde(a)-onde(b)||(a.endsWith('|Teoria e mapa')?0:1)-(b.endsWith('|Teoria e mapa')?0:1)));
for(let n=0;n<730;n++,d.setDate(d.getDate()+1)){
const k=chaveDia(d),abertos=ps.filter(p=>!p.prova||n<dist(p)),livre=c=>!marcado.has(c)&&donos.get(c).some(p=>abertos.includes(p)),resta=disc=>filas.get(disc).filter(livre);
if(n>=ultima&&![...filas.keys()].some(x=>resta(x).length))break;
let blocos=Math.floor((+horas[d.getDay()]||0)/30)-(n===0?usadosHoje:0);if(blocos<=0||folga.has(k))continue;
/* duas disciplinas por dia: cada uma junta crédito no ritmo que precisa para terminar antes da prova */
const com=[...filas.keys()].map(disc=>{const l=resta(disc);if(!l.length)return null;const quem=new Set(l.flatMap(c=>donos.get(c).filter(p=>abertos.includes(p))));
const prazo=Math.min(...[...quem].map(p=>p.prova?Math.max(1,dist(p)-reta(p)-n):180));
credito.set(disc,(credito.get(disc)||0)+(modo==='urgente'?1000/prazo+l.length/1000:l.length/prazo));return{disc,quem,l}}).filter(Boolean).sort((a,b)=>credito.get(b.disc)-credito.get(a.disc));
if(!com.length){if(n>=ultima)break;continue}
/* a segunda completa a primeira: traz o outro edital, ou o específico quando a primeira é comum */
const a=com[0],todos=a.quem.size>1,b=com.slice(1).find(o=>todos?o.quem.size===1:o.quem.size>1||![...o.quem].some(p=>a.quem.has(p)))||com[1];
const dupla=b?[a,b]:[a];let i=0;
const usa=o=>{const c=o.l.find(c=>!marcado.has(c));if(!c)return false;marcado.set(c,k);credito.set(o.disc,credito.get(o.disc)-1);blocos--;return true};
const metade=Math.ceil(blocos/dupla.length);
dupla.forEach(o=>{for(let q=0;q<metade&&blocos>0;q++)if(!usa(o))break});
while(blocos>0){const o=dupla.concat(com).find(o=>o.l.some(c=>!marcado.has(c)));if(!o)break;usa(o)}}
return{marcado,revs}}
const emOrdem=l=>l.sort((a,b)=>(a.t?posTopico(a.t):1e9)-(b.t?posTopico(b.t):1e9)||(a.tipo==='Teoria e mapa'?0:1)-(b.tipo==='Teoria e mapa'?0:1));
function simula(planos,horas){const hj=chaveDia(),feitas=new Set(),hoje=new Set();
planos.forEach(p=>p.feitos.forEach(x=>{if(x.rev)return;feitas.add(chaveBloco(x));if(x.data===hj)hoje.add(chaveBloco(x))}));
const ativos=planos.filter(p=>!p.prova||p.prova>hj).map(p=>{const vistos=new Set(p.feitos.filter(x=>!x.rev).map(chaveBloco)),meus=[],ja=[];
p.fila.forEach(x=>{const c=chaveBloco(x);if(vistos.has(c))return;vistos.add(c);if(feitas.has(c))ja.push({...x,feito:true,data:hj});else meus.push(x)});emOrdem(meus);return{...p,meus,ja,i:0}});
const tenta=modo=>{const lista=ativos.map(p=>({...p,i:0})),a=agenda(lista,horas,modo,hoje.size);
const res=lista.map(p=>{const itens=[],sobra=[];p.meus.forEach(x=>{const data=a.marcado.get(chaveBloco(x));if(data&&(!p.prova||data<p.prova))itens.push({...x,data});else sobra.push(x)});
const fim=p.prova||itens.reduce((m,x)=>x.data>m?x.data:m,hj);
const rev=a.revs.filter(x=>p.prova?x.data<fim:x.data<=fim);
const juntos=p.meus.filter(x=>ativos.some(o=>o.id!==p.id&&o.meus.some(y=>chaveBloco(y)===chaveBloco(x)))).length;
return{id:p.id,nome:p.nome,prova:p.prova,precisa:p.meus.length,juntos,sobra,fim:itens.reduce((m,x)=>x.data>m?x.data:m,''),itens:p.feitos.concat(p.ja,itens,rev).sort((x,y)=>x.data<y.data?-1:x.data>y.data?1:0)}});
return{res,faltam:new Set(res.flatMap(r=>r.sobra.map(chaveBloco))).size}};
const a=tenta('junto');if(!a.faltam)return a;const b=tenta('urgente');return b.faltam<a.faltam?b:a}
/* quantos minutos a mais por dia de estudo fariam tudo caber */
function minutosAMais(planos,horas){for(let m=30;m<=720;m+=30){const h={};for(let n=0;n<7;n++)h[n]=+horas[n]?+horas[n]+m:0;if(!simula(planos,h).faltam)return m}return 0}
/* mesclado: os concursos dividem o mesmo tempo; individual: cada cronograma é montado sozinho, com o tempo todo */
const mesclar=()=>!!pega('junto_v1',1);
function aplica(){const horas=meuTempo(),ps=comPlano().map(paraEncaixe),l=salvos();
(mesclar()?[ps]:ps.map(p=>[p])).flatMap(g=>simula(g,horas).res).forEach(r=>{const c=l.find(x=>x.id===r.id);if(c&&c.plano)c.plano={...c.plano,horas,v:4,itens:r.itens,sobra:r.sobra}});guarda('concursos_v1',l)}
/* quem já usava o app com dois cronogramas passa a dividir o mesmo tempo */
/* o que não foi feito passa sozinho para os próximos dias; com conta, espera sincronizar para não passar por cima do outro aparelho */
let REORG=0;
const atrasados=()=>{const hj=chaveDia(),F=folgas();return comPlano().filter(c=>!c.plano.prova||c.plano.prova>hj).reduce((a,c)=>a+c.plano.itens.filter(x=>!x.feito&&(!x.rev&&x.data<hj||x.data>=hj&&F.has(x.data))).length,0)};
function prepara(){if(!comPlano().length)return false;if(typeof temConta==='function'&&temConta()&&conta()&&!SINCOU&&navigator.onLine)return false;
if(!pega('tempo_v1',null))guarda('tempo_v1',meuTempo());const n=atrasados();if(!n&&comPlano().every(c=>c.plano.v===4))return false;aplica();if(n)REORG=n;return true}
/* o dia virou com o app aberto, ou acabou de sincronizar */
function atualizaAtraso(){if(prepara()&&!/^#(provas|concurso|conta)$/.test(location.hash)&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!$('#home').hidden&&!rascunho)rota()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)atualizaAtraso()});
/* app aberto na virada da meia-noite */
let DIA=chaveDia();setInterval(()=>{if(chaveDia()!==DIA){DIA=chaveDia();atualizaAtraso()}},60000);
/* marcar um bloco vale para todos os cronogramas que têm o mesmo conteúdo */
function marcaBloco(id,i,v){const l=salvos(),alvo=l.find(x=>x.id===id).plano.itens[i];alvo.feito=v;if(alvo.t&&alvo.tipo==='Teoria e mapa')anotaAula(alvo.t,v);
if(!alvo.rev){const k=chaveBloco(alvo),hj=chaveDia();l.forEach(c=>{if(!c.plano||c.id===id)return;let achou=false;
c.plano.itens.forEach(x=>{if(!x.rev&&chaveBloco(x)===k){x.feito=v;achou=true}});
const s=c.plano.sobra||[],j=s.findIndex(x=>chaveBloco(x)===k);if(v&&!achou&&j>=0){c.plano.itens.push({...s[j],data:hj,feito:true});s.splice(j,1)}})}
guarda('concursos_v1',l)}
const tambemEm=x=>{if(x.rev)return[];const k=chaveBloco(x),eu=ativo();return comPlano().filter(c=>eu&&c.id!==eu.id&&c.plano.itens.concat(c.plano.sobra||[]).some(y=>!y.rev&&chaveBloco(y)===k)).map(c=>c.plano.nome||c.nome)};
/* minutos do dia que já estão ocupados por outros concursos */
function deOutros(data){const eu=ativo();if(!mesclar()||!eu||!eu.plano)return 0;const meus=new Set(eu.plano.itens.filter(x=>x.data===data&&!x.rev).map(chaveBloco)),o=new Set();
comPlano().forEach(c=>{if(c.id!==eu.id)c.plano.itens.forEach(x=>{if(x.data===data&&!x.rev&&!meus.has(chaveBloco(x)))o.add(chaveBloco(x))})});return o.size*30}
const notaOutros=data=>{const m=deOutros(data);return m?`<p class="mu">+ ${hm(m)} deste dia são de outro concurso</p>`:''};
/* cartão que diz se os concursos cabem juntos */
function cartaoEncaixe(planos,horas){if(!planos.length)return'';const s=simula(planos,horas),semana=Object.values(horas).reduce((a,b)=>a+(+b||0),0);
if(!s.res.length)return'';const varios=s.res.length>1,mais=s.faltam?minutosAMais(planos,horas):0;
const datas=s.res.map(r=>r.prova).filter(Boolean),mesmo=datas.find((x,i)=>datas.indexOf(x)!==i);
return`<div class="card${s.faltam?' warn':''}"><b>${s.faltam?'⚠️ Não cabe':'✅ Cabe'} no seu tempo${varios?` (${s.res.length} concursos juntos)`:''}</b>
<p class="mu">Seu tempo total: ${hm(semana)} por semana, ${varios?'dividido entre os concursos':'só para este concurso'}.</p>
${s.res.map(r=>`<p><b>${escH(r.nome)}</b><br><small>${r.prova?'Prova em '+br(r.prova)+'/'+r.prova.slice(0,4)+' · ':''}faltam ${hm(r.precisa*30)} de estudo${r.juntos?`, sendo ${hm(r.juntos*30)} de matéria que vale para outro concurso (conta uma vez)`:''}. ${r.sobra.length?`<b>Ficam ${hm(r.sobra.length*30)} de fora.</b>`:r.fim?'Termina o conteúdo em '+br(r.fim)+'.':'Conteúdo em dia.'}</small></p>`).join('')}
${s.faltam?`<p>${mais?`Para caber tudo, coloque mais <b>${hm(mais)}</b> em cada dia que você estuda, ou tire`:'Nem com muito mais tempo cabe. Tire'} matérias ou um dos concursos.</p>`:''}
${mesmo?`<p>⚠️ Há duas provas marcadas para ${br(mesmo)}. Confira os horários no edital.</p>`:''}</div>`}
const camposTempo=h=>`<div class="semana">${[1,2,3,4,5,6,0].map(n=>`<label>${DIAS_S[n].slice(0,3)}<input type="number" inputmode="numeric" min="0" step="30" data-h2="${n}" value="${+h[n]||0}"></label>`).join('')}</div>`;
const lerTempo=()=>{const h={};$('#home').querySelectorAll('[data-h2]').forEach(e=>h[e.dataset.h2]=+e.value||0);return h};

;
/* ---------- teste de nível: prova antiga em PDF vira simulado. Tudo é lido no aparelho ---------- */
async function linhasPdf(arq){await carregaPdf();const doc=await pdfjsLib.getDocument({data:new Uint8Array(await arq.arrayBuffer()),isEvalSupported:false}).promise,pags=[];
for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),vp=pg.getViewport({scale:1}),meio=vp.width/2,/* sem a marca RASCUNHO e sem texto girado (marca-d'água, código da margem): eles cruzam o meio da página e embaralham as colunas */
it=(await pg.getTextContent()).items.filter(x=>x.str.trim()&&!/^\s*R\s*A\s*S\s*C\s*U\s*N\s*H\s*O\s*$/.test(x.str)&&Math.abs(x.transform[1])<.01&&Math.abs(x.transform[2])<.5);
const ls=[],poe=(itens,y)=>{if(!itens.length)return;itens.sort((a,b)=>a.transform[4]-b.transform[4]);let t='',fim=null;itens.forEach(x=>{if(fim!==null&&x.transform[4]-fim>1.5&&!/\s$/.test(t))t+=' ';t+=x.str;fim=x.transform[4]+x.width});ls.push({t:t.replace(/\s+/g,' ').trim(),p:i-1,borda:y>vp.height*.92||y<vp.height*.08})};
it.sort((a,b)=>b.transform[5]-a.transform[5]||a.transform[4]-b.transform[4]);const rows=[];it.forEach(x=>{const u=rows[rows.length-1];if(u&&Math.abs(u.y-x.transform[5])<3)u.l.push(x);else rows.push({y:x.transform[5],l:[x]})});
/* linha que atravessa o meio separa as faixas; dentro de cada faixa vai a coluna esquerda inteira e depois a direita */
let esq=[],dir=[];const solta=()=>{esq.concat(dir).forEach(u=>poe(u.l,u.y));esq=[];dir=[]};
rows.forEach(u=>{const e=u.l.filter(x=>x.transform[4]+x.width/2<meio),d=u.l.filter(x=>x.transform[4]+x.width/2>=meio);
const atravessa=u.l.some(x=>x.transform[4]<meio-8&&x.transform[4]+x.width>meio+8)||(e.length&&d.length&&Math.min(...d.map(x=>x.transform[4]))-Math.max(...e.map(x=>x.transform[4]+x.width))<9);
if(atravessa){solta();poe(u.l,u.y)}else{if(e.length)esq.push({l:e,y:u.y});if(d.length)dir.push({l:d,y:u.y})}});solta();pags.push(ls)}
/* cabeçalho e rodapé: linhas na borda que se repetem, e linhas em maiúsculas repetidas em 3 páginas ou mais */
const chave=l=>l.replace(/\d+/g,'#'),n={},m={};pags.forEach(p=>{new Set(p.filter(l=>l.borda).map(l=>chave(l.t))).forEach(k=>n[k]=(n[k]||0)+1);new Set(p.map(l=>chave(l.t))).forEach(k=>m[k]=(m[k]||0)+1)});
return pags.flatMap(p=>p.filter(l=>{if(ALT.test(l.t)||/^(quest[aã]o\s*)?0*\d{1,3}[.)]?$/i.test(l.t)&&!l.borda)return true;const k=chave(l.t);
if(l.borda&&pags.length>1&&n[k]>=2)return false;return!(m[k]>=3&&l.t.length>8&&l.t===l.t.toUpperCase())}))}

const MATERIA=/^(L[IÍ]NGUA |PORTUGU[EÊ]S|RACIOC|MATEM[AÁ]TICA|INFORM[AÁ]TICA|NO[CÇ][OÕ]ES |CONHECIMENTOS|LEGISLA[CÇ]|DIREITO |SA[UÚ]DE |ATUALIDADES)/;
const ALT=/^\(?\s*([A-Ea-e])\s*[).\-–]\s*(.*)$/;
/* o PDF quebra a frase no fim de cada linha: aqui ela volta a ser um parágrafo */
function junta(ls){const max=Math.max(0,...ls.map(l=>l.length));let out='',ant='';
for(const l of ls){if(!out)out=l;
else if(/[a-zà-ú]-$/i.test(ant)&&/^[a-zà-ú]/.test(l))out=/^(se|lo|la|los|las|me|te|lhe|lhes|nos|o|a|os|as)([^a-zà-ú]|$)/.test(l)?out+l:out.slice(0,-1)+l;
else if(/^([IVX]{1,4}\s*[.)\-–]\s|[•▪]|\(\s{0,3}\)|\d{1,2}[.)]\s)/.test(l)||(/[.:?!”"]$/.test(ant)&&/^[A-ZÀ-Ú“"(]/.test(l)&&ant.length<max*.7))out+='\n'+l;
else out+=' '+l;ant=l}
return out}
/* título de matéria ("... Questões de 13 a 15") que grudou no fim de uma alternativa: sai dali e vale para aquelas questões.
   Também tira a palavra RASCUNHO, que a coluna ao lado mistura no texto. Serve para provas já salvas. */
const RX_SUB=/^\s*(L[íi]ngua Portuguesa|Portugu[êe]s|Matem[áa]tica|Racioc[íi]nio L[óo]gico(?:[- ]+Matem[áa]tico)?|(?:No[çc][õo]es de )?Inform[áa]tica|Atualidades|(?:Hist[óo]ria|Geografia)(?: e Geografia)? d[eoa] [A-ZÀ-Ú][A-Za-zÀ-ú ]{2,30}|Conhecimentos Gerais|Legisla[çc][ãa]o|Sa[úu]de P[úu]blica)\s*$/;
const RX_CAPA=/\s*(CONCURSO P[ÚU]BLICO\b[^\n]{0,20}EDITAL|Ao receber este Caderno)[\s\S]*$/;
const VERSAO_LEITOR=3;
/* prova já salva e lida por um leitor antigo: relê o PDF guardado e troca os textos, sem mexer nas respostas */
async function rele(p){if(p.v>=VERSAO_LEITOR)return false;const arq=await pegaPdf(p.id);if(!arq)return false;
try{const novas=lerProva(await linhasPdf(arq)).questoes,m=new Map(novas.map(q=>[q.n,q]));if(novas.length<p.q.length)return false;p.q=p.q.map(q=>m.get(q.n)||q)}catch(e){return false}
p.v=VERSAO_LEITOR;guarda('prova_v1',p);return true}
const RX_SECAO=/\s*((?:(?:[A-ZÀ-Ú][A-ZÀ-Ú\/\-]*)[,;:]?\s+){1,30})[Qq](?:uest[õo]es|UEST[ÕO]ES)\s+(?:de\s+|DE\s+)?0*(\d{1,3})\s+(?:a|A|à|À|até|ATÉ)\s+0*(\d{1,3})\.?\s*$/;
function secoes(qs){let mudou=false;const limpa=t=>{const n=String(t||'').replace(/\bRASCUNHO\b[ \t]*/g,'').trim();if(n!==(t||''))mudou=true;return n};
const faixas=[];qs.forEach(q=>{q.en=limpa(q.en);q.ctx=limpa(q.ctx);q.alt=q.alt.map(a=>{a=limpa(a);const m=a.match(RX_SECAO);if(!m)return a;const t=m[1].replace(/\s+/g,' ').trim();if(t.length<6)return a;mudou=true;faixas.push([t,+m[2],+m[3]]);return a.slice(0,m.index).trim()})});
faixas.forEach(([t,a,b])=>qs.forEach(q=>{if(q.n>=a&&q.n<=b)q.mat=t}));return mudou}
const RX_FAIXA=/quest[õoÕO]es\s+(?:de\s+)?0*(\d{1,3})\s+(?:a|à|até)\s+0*(\d{1,3})/i;
const RX_ASSUNTO=/portugu|racioc|matem|inform|conhecimentos|espec[ií]fic|realidade|hist[oó]ri|geogr|sa[uú]de|sus\b|legisla|direito|no[cç][oõ]es|atualidades|[eé]tica|reda[cç]/i;
const soCaixa=t=>t===t.toUpperCase()&&/[A-ZÀ-Ú]{2}/.test(t)&&t.length<110&&!ALT.test(t)&&!/^\d+\s*[.)\-–]/.test(t)&&!/[.?!:”"]$/.test(t);
/* acha "Questões de 13 a 15" e o quadro da capa, devolve as faixas e tira os títulos do meio das questões */
function faixasDe(ls){const faixas=[],fora=new Set();
ls.forEach((l,i)=>{const m=l.t.match(RX_FAIXA);
if(m&&l.t.length<170){let resto=l.t.replace(m[0],'').replace(/^[\s\-–:|(),.]+|[\s\-–:|(),.]+$/g,'');
if(/[a-zà-ú]/.test(resto)&&(/texto|responder|leia|refere|base|seguir/i.test(resto)||!RX_ASSUNTO.test(resto)||resto.length>70))return;
let j=i-1;const antes=[];while(j>=0&&antes.length<6&&soCaixa(ls[j].t)){antes.unshift(ls[j].t);fora.add(j);j--}
let t=antes.concat(resto?[resto]:[]).join(' ');
if(!t){let k=i+1;const depois=[];while(k<ls.length&&depois.length<4&&soCaixa(ls[k].t)){depois.push(ls[k].t);fora.add(k);k++}t=depois.join(' ')}
if(t){faixas.push([t,+m[1],+m[2]]);fora.add(i)}return}
const q=l.p<2&&l.t.match(/^([A-Za-zÀ-ú][A-Za-zÀ-ú ,\-\/]{4,90}?)[\s.:|]+0*(\d{1,3})\s*(?:a|à|-|–)\s*0*(\d{1,3})$/);
if(q&&RX_ASSUNTO.test(q[1])&&+q[3]>=+q[2]){faixas.push([q[1].trim(),+q[2],+q[3]]);fora.add(i)}});
/* no lugar do título fica uma marca: a questão anterior termina ali */
return{faixas,resto:ls.map((l,i)=>fora.has(i)?{t:'\u0001',p:l.p}:l)}}
/* prova que junta tudo em "Conhecimentos Gerais": separa o bloco de Português e o de Matemática pelo conteúdo */
const RX_PT=/\btexto\b|palavra|\bfrase|per[ií]odo|v[ií]rgula|acentu|concord|\bsujeito\b|\bverbo|substantiv|pronome|s[ií]laba|sin[ôo]nimo|ant[ôo]nimo|quadrinho|personagem|linguagem|ortograf|\bcrase\b|grafad|\blinhas? \d|trecho|\bautor/i;
function bloco(qs,eh){let melhor=[],g=[];qs.forEach((q,i)=>{if(!eh(q))return;if(g.length&&i-g[g.length-1]>3){if(g.length>melhor.length)melhor=g;g=[]}g.push(i)});if(g.length>melhor.length)melhor=g;return melhor.length>=4?qs.slice(melhor[0],melhor[melhor.length-1]+1):[]}
function separaGerais(qs){const ger=qs.filter(q=>/GERAIS|B[AÁ]SICOS/i.test(q.mat||''));if(ger.length<8)return false;
const pt=q=>RX_PT.test(q.en+' '+q.alt.join(' '));
const mt=q=>!pt(q)&&(q.alt.filter(a=>/^\s*(R\$\s*)?\d/.test(a)).length>=3||/\balgarismo\b|quantos? (é|são|pesa|custa|metros|litros)/i.test(q.en));
const m=bloco(ger,mt),p=bloco(ger.filter(q=>!m.includes(q)),pt);
p.forEach(q=>q.mat='PORTUGUÊS');m.forEach(q=>q.mat='MATEMÁTICA');return !!(p.length||m.length)}
/* quadrinho, charge ou figura: o desenho não sai como texto, então a página do PDF aparece junto das questões dele */
const RX_FIG=/quadrinho|tirinha|charge|\bfigura\b(?! de linguagem)|gr[aá]fico (?:acima|abaixo|a seguir)|imagem (?:acima|abaixo|a seguir)/i;
const RX_CAB=/\s*(?:Fonte:[\s\S]*?)?(?:Sobre|Observe|Analise|Leia|Considere|Com base n)[^.]{0,80}?(?:quadrinho|tirinha|charge|figura|imagem|gr[aá]fico|tabela)[\s\S]{0,80}?quest[õo]es\s+(?:de\s+)?0*(\d{1,3})\s+(?:a|à|até|e)\s+0*(\d{1,3})\.?\s*$/i;
function figuras(qs){let mudou=false;
/* capa de um segundo caderno que grudou na última alternativa */
qs.forEach(q=>q.alt=q.alt.map(x=>{const y=String(x).replace(RX_CAPA,'');if(y&&y!==x){mudou=true;return y}return x}));
/* provas já salvas: um "texto." que sobrou na linha foi lido como início de texto de apoio */
qs.forEach((q,i)=>{if(q.ctx==='texto.'){const a=qs[i-1];if(a&&a.ctx!=='texto.'){a.alt[a.alt.length-1]+=' texto.'}mudou=true;q.tx=1}});qs.forEach(q=>{if(q.tx){q.ctx='';delete q.tx}});
/* o texto de apoio vale só para o intervalo que ele anuncia */
qs.forEach(q=>{const m=String(q.ctx||'').match(RX_FAIXA);if(m&&(q.n<+m[1]||q.n>+m[2])){q.ctx='';mudou=true}});
qs.forEach(q=>q.alt=q.alt.map(x=>{const m=String(x).match(RX_CAB);if(!m)return x;mudou=true;qs.forEach(o=>{if(o.n>=+m[1]&&o.n<=+m[2])o.fig=q.pg||0});return x.slice(0,m.index).trim()}));
qs.forEach(q=>{if(q.fig===undefined&&!q.falha&&RX_FIG.test(q.en)){q.fig=q.pg||0;mudou=true}});return mudou}
let FIG={};
function mostraFigura(p,q){const onde=$('#figura');if(!onde||q.fig===undefined)return;const k=p.id+':'+q.fig;if(FIG.k===k){onde.appendChild(FIG.el);return}
pegaPdf(p.id).then(arq=>{const o=$('#figura');if(!o)return;if(arq){const el=document.createElement('div');el.innerHTML='';FIG={k,el};o.innerHTML='';o.appendChild(el);mostraPagina(arq,q.fig,el);return}
o.innerHTML='<label class="solta"><span>🖼️</span><b>Esta questão tem figura</b><small>Escolha o PDF da prova de novo para ela aparecer. Suas respostas ficam.</small><input type="file" accept=".pdf,application/pdf" hidden></label>';
o.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(!f)return;salvandoPdf=guardaPdf(p.id,f);await salvandoPdf;faz('marcou')}})}
function lerProva(entrada){const todas=entrada.map(l=>typeof l==='string'?{t:l,p:0}:l).map(l=>({t:l.t.replace(/\bRASCUNHO\b[ \t]*/g,'').trim(),p:l.p})).filter(l=>l.t);
const{faixas,resto}=faixasDe(todas),linhas=resto.map(l=>l.t),pags=resto.map(l=>l.p);const comPalavra=linhas.filter(l=>/^quest[aã]o\s*\d+/i.test(l)).length>=5;
const temA=i=>linhas.slice(i,i+15).some(l=>/^\(?\s*a\s*\)/i.test(l));
const inicio=(l,i,ult)=>{if(comPalavra){const m=l.match(/^quest[aã]o\s*0*(\d{1,3})\b[\s.:)\-–]*(.*)$/i);return m?{n:+m[1],resto:m[2]}:null}
let m=l.match(/^0*(\d{1,3})\s*(?:[.)\-–]\s*(?!\d)(.*))?$/);if(m)return{n:+m[1],resto:m[2]||''};
/* "3 No período..." sem ponto: só vale se for o número esperado e vierem alternativas logo depois */
m=l.match(/^0*(\d{1,3})\s+([A-ZÀ-Ú“"(].*)$/);return m&&+m[1]===ult+1&&temA(i)?{n:+m[1],resto:m[2]}:null};
const qs=[];let q=null,mat='',ctx=[],solto=[],lendoTexto=false;
const fecha=()=>{if(q)qs.push(q);q=null};
linhas.forEach((l,i)=>{
if(l==='\u0001'){fecha();ctx=[];solto=[];lendoTexto=false;return}
if(l.length<70&&(l===l.toUpperCase()&&MATERIA.test(l)||RX_SUB.test(l))){fecha();mat=l;ctx=[];solto=[];lendoTexto=false;return}
const ult=q?q.n:qs.length?qs[qs.length-1].n:0,m=inicio(l,i,ult);
/* as instruções da capa também são numeradas: quando a questão 1 de verdade chega, o que veio antes é descartado */
if(m&&m.n===1&&ult&&!qs.some(x=>x.alt.length>=4)&&!(q&&q.alt.length>=4)){qs.length=0;q=null;if(solto.length){ctx=solto;solto=[]}lendoTexto=false;q={n:1,mat,ctx,pg:pags[i],en:m.resto?[m.resto]:[],alt:[]};return}
if(m&&(ult?m.n>ult&&m.n<=ult+3:m.n<=3)&&!(q&&!comPalavra&&!q.alt.length&&m.n!==ult+1)){fecha();if(solto.length){ctx=solto;solto=[]}lendoTexto=false;q={n:m.n,mat,ctx,pg:pags[i],en:m.resto?[m.resto]:[],alt:[]};return}
if(!lendoTexto&&/^[•■▪●◦*\-–\s]*(leia |texto(?=\s+(?:[IVX]+\b|\d)|\s*:|\s*$|\s+(?:para|referente|comum)\b[^.]{0,40}quest)|observe o texto|considere o texto|aten[cç][aã]o:? )/i.test(l)&&(!q||q.alt.length>=4)){fecha();lendoTexto=true;solto=[l];return}
if(lendoTexto||!q){if(lendoTexto)solto.push(l);return}
/* recomeçou na letra A sem o número ter sido visto: é outra questão grudada na última alternativa */
if(q.alt.length>=4&&/^\(?\s*a\s*\)/i.test(l)){const u=q.alt[q.alt.length-1];let k=u.findIndex(x=>/[.?!”"]$/.test(x));if(k<0||k===u.length-1)k=0;
const en=u.splice(k+1).filter(x=>!/^\d{1,3}$/.test(x));if(en.length){const n=q.n+1;fecha();q={n,mat,ctx,pg:pags[i],en,alt:[]}}}
const partes=ALT.test(l)?l.split(/\s+(?=\(?[A-Ea-e]\)\s)/):[l];
for(const p of partes){const a=p.match(ALT),letra=a&&a[1].toUpperCase();
if(a&&letra==='ABCDE'[q.alt.length])q.alt.push([a[2]]);else if(q.alt.length)q.alt[q.alt.length-1].push(p);else q.en.push(p)}});
fecha();qs.forEach(q=>q.alt=q.alt.map(a=>junta(a.filter(Boolean)).trim()));const boas=qs.filter(q=>q.alt.length>=4&&q.alt.every(Boolean));
const saida=boas.map(q=>({n:q.n,mat:q.mat,ctx:junta(q.ctx),en:junta(q.en),alt:q.alt,pg:q.pg}));secoes(saida);
/* a numeração tem de bater com a da prova: o que não deu para separar entra marcado, para responder olhando a página */
const fim=Math.max(0,...faixas.map(f=>f[2]),...qs.map(q=>q.n)),falhas=[];
if(saida.length>=3&&fim<=200&&fim-saida.length<=fim*.4){const nAlt=Math.max(4,...saida.map(q=>q.alt.length));
for(let n=1;n<=fim;n++)if(!saida.some(q=>q.n===n)){const ant=saida.filter(q=>q.n<n).pop()||saida[0];falhas.push(n);saida.push({n,mat:'',ctx:'',en:'',alt:Array(nAlt).fill(''),pg:ant.pg,falha:true});saida.sort((a,b)=>a.n-b.n)}}
saida.forEach(q=>{const f=faixas.find(f=>q.n>=f[1]&&q.n<=f[2]);if(f)q.mat=f[0].toUpperCase()});
figuras(saida);separaGerais(saida);
return{questoes:saida,falhas,puladas:falhas.length}}

/* aceita "1A 2B", "1-A", tabela (linha de números e linha de letras) ou só as letras em sequência */
function lerGabarito(t){const g={},so=t.replace(/[\s,;]/g,'');if(/^[A-EXa-ex*]{5,}$/.test(so)){[...so.toUpperCase()].forEach((x,i)=>g[i+1]=x);return g}
const ls=t.split('\n').map(l=>l.trim().split(/[\s|]+/).filter(Boolean));
for(let i=0;i<ls.length-1;i++){const a=ls[i].filter(x=>/^\d{1,3}$/.test(x)),b=ls[i+1].filter(x=>/^([A-E]|X|\*)$/i.test(x));if(a.length>=4&&a.length===b.length)a.forEach((n,j)=>g[+n]=b[j].toUpperCase())}
for(const m of t.matchAll(/(?<![\d\/.,])(\d{1,3})\s*[-–.:)=]?\s*(anulad[ao]|[A-E]|X|\*)(?![A-Za-zÀ-ú])/gi))if(!(+m[1] in g))g[+m[1]]=/^anul/i.test(m[2])?'X':m[2].toUpperCase();return g}

/* descobre o assunto de cada questão comparando com o conteúdo do próprio app. É uma estimativa */
let CORPUS=null;
const nomeTop=id=>{const{d,i}=acha(id);return DISC[d].nomes[i]};
function corpus(){return CORPUS||(CORPUS=indice().map(t=>{const tx=t.tudo+' '+semAc(TOPICOS[t.id].questoes.map(x=>String(x.e).replace(/<[^>]+>/g,' ')).join(' '));return{id:t.id,set:new Set(tx.split(/[^a-z0-9]+/).map(w=>w.slice(0,7)))}}))}
function assunto(q){if(q.falha)return 0;const sec=semAc(q.mat||''),en=semAc(q.en),ds=RX_DISC.map((r,i)=>r.test(sec)?i:-1).filter(i=>i>=0);
if(/raciocinio|matematic/.test(sec))ds.push(1,2);
if(sec&&!ds.length&&!/especificos|basicos|gerais/.test(sec))return 0;
const ids=ds.length?new Set(ds.flatMap(i=>DISC[i]?DISC[i].ids:[])):null,vale=id=>!ids||ids.has(id);
const direto=Object.keys(RX_TOP).map(Number).filter(id=>TOPICOS[id]&&vale(id)&&RX_TOP[id].test(en));
if(direto.length===1)return direto[0];
if(ds.includes(0)&&/\b(o texto|do texto|no texto|segundo o autor|o autor|depreende|infere|infer[ie]-se)\b/.test(en))return 15;
const ws=[...new Set((en+' '+semAc(q.alt.join(' '))).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!VAZIAS.has(w)).map(w=>w.slice(0,7)))];
const C=corpus(),idf={};ws.forEach(w=>{const n=C.filter(t=>t.set.has(w)).length;idf[w]=n?Math.log(C.length/n):0});
const tot=ws.reduce((a,w)=>a+idf[w],0);if(tot<6)return 0;
const nota=C.filter(t=>vale(t.id)).map(t=>({id:t.id,p:ws.reduce((a,w)=>a+(t.set.has(w)?idf[w]:0),0)/tot})).sort((a,b)=>b.p-a.p);
return nota[0]&&nota[0].p>=(ids?.45:.6)&&(!nota[1]||nota[0].p-nota[1].p>=.03)?nota[0].id:0}
const textoGab=g=>Object.keys(g).sort((a,b)=>a-b).map(n=>n+g[n]).join(' ');
function verProvas(){const p=pega('prova_v1',null),h=pega('testes_v1',[]);tela('inicio','Simulado de prova','Teste de nível','<span class="pl">Envie o PDF, responda e veja seu diagnóstico</span>');
$('#home').innerHTML=`<button class="opt" data-h="inicio">← Início</button>
${p?`<button class="chamada" id="continua"><b>Continuar: ${escH(p.nome)}</b><span>${respondidas(p)} de ${valem(p).length} respondidas →</span></button><button class="opt" id="descarta">🗑 Excluir este simulado em andamento</button>`:''}
${h.length?'<button class="opt" data-h="simulados">📊 Desempenho nos simulados</button>':''}
<p class="mu">Baixe a prova e o gabarito na internet e envie aqui.</p>
<label class="solta"><span>📝</span><b>1. Escolher o PDF da prova</b><small>precisa ter texto, não pode ser foto</small><input type="file" id="pdfp" accept=".pdf,application/pdf" hidden></label>
<p class="mu" id="aviso"></p><div id="gab"></div>
${h.length?`<h2>Seus simulados</h2>${cartoesSim(h)}`:''}`;liga();ligaLista(verProvas);
if(p)confirma($('#descarta'),()=>{apagaProva();verProvas()});
if(p)$('#continua').onclick=()=>faz();
$('#pdfp').onchange=async e=>{const f=e.target.files[0];if(!f)return;const av=$('#aviso');av.textContent='Lendo a prova...';
try{const r=lerProva(await linhasPdf(f));if(r.questoes.length<3){av.textContent='Não consegui separar as questões desse PDF. Se for foto ou escaneado, não dá para ler.';return}
av.textContent=`A prova tem ${r.questoes.length} questões.${r.falhas.length?` Não consegui separar o texto de: ${r.falhas.join(', ')}. Elas entram mesmo assim, e você responde olhando a página.`:' Separei todas.'}`;pedeGabarito(f.name.replace(/\.pdf$/i,''),r.questoes,f)}catch(x){av.textContent='Não consegui ler esse arquivo.'}}}
function pedeGabarito(nome,q,arq){$('#gab').innerHTML=`<div class="card"><b>2. Gabarito</b><p class="mu">Envie o PDF ou cole (ex.: 1A 2C 3E). Se ele tiver vários cargos ou tipos de prova, cole só o seu.</p><input type="file" id="pdfg" accept=".pdf,.txt,application/pdf" aria-label="Arquivo do gabarito"><textarea id="tg" rows="4" placeholder="1A 2C 3E ..."></textarea><p class="mu" id="ng"></p><button class="opt on" id="comeca">Começar o teste</button><p class="mu">Sem gabarito dá para começar e colar no final.</p></div>`;
const conta=()=>{const g=lerGabarito($('#tg').value);$('#ng').textContent=$('#tg').value?`Gabarito para ${q.filter(x=>g[x.n]).length} das ${q.length} questões. Confira se bate com o oficial.`:''};$('#tg').oninput=conta;
$('#pdfg').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const t=/\.txt$/i.test(f.name)?await f.text():(await linhasPdf(f)).map(l=>l.t).join('\n');$('#tg').value=textoGab(lerGabarito(t));conta();if(!$('#tg').value)$('#ng').textContent='Não achei o gabarito nesse arquivo. Cole as respostas.'}catch(x){$('#ng').textContent='Não consegui ler esse arquivo. Cole as respostas.'}};
$('#comeca').onclick=()=>{const p={id:Date.now(),nome,q,r:{},g:lerGabarito($('#tg').value),i:0};guarda('prova_v1',p);if(!pega('prova_v1',null)){$('#ng').textContent='Sem espaço no aparelho para salvar a prova.';return}salvandoPdf=guardaPdf(p.id,arq);faz()}}
/* o PDF fica só neste aparelho, para mostrar a página original (figuras, tabelas, tirinhas) */
const bancoPdf=()=>new Promise((ok,erro)=>{const r=indexedDB.open('rumo_pdf',1);r.onupgradeneeded=()=>r.result.createObjectStore('pdf');r.onsuccess=()=>ok(r.result);r.onerror=erro});
let salvandoPdf=Promise.resolve();
async function guardaPdf(id,arq){try{const db=await bancoPdf();await new Promise(ok=>{const t=db.transaction('pdf','readwrite');t.objectStore('pdf').put({id,arq},'atual');t.oncomplete=t.onerror=t.onabort=ok})}catch(e){}}
async function pegaPdf(id){try{await salvandoPdf;const db=await bancoPdf(),v=await new Promise(ok=>{const r=db.transaction('pdf').objectStore('pdf').get('atual');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)});return v&&v.id===id?v.arq:null}catch(e){return null}}
async function mostraPagina(arq,n,onde){onde.innerHTML='<p class="mu">Abrindo a página...</p>';try{await carregaPdf();const doc=await pdfjsLib.getDocument({data:new Uint8Array(await arq.arrayBuffer()),isEvalSupported:false}).promise;
let atual=Math.max(0,Math.min(doc.numPages-1,n));const desenha=async()=>{const pg=await doc.getPage(atual+1),base=pg.getViewport({scale:1}),vp=pg.getViewport({scale:1400/base.width}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;c.style.width='100%';c.style.display='block';
await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
onde.innerHTML=`<div class="navq" style="position:static;align-items:center"><button class="opt" id="pa">← Página</button><span class="mu" style="white-space:nowrap">${atual+1} de ${doc.numPages}</span><button class="opt" id="pp">Página →</button></div><p class="mu">Toque na página para aumentar.</p><div style="overflow:auto;background:#fff"></div>`;
onde.lastChild.appendChild(c);c.onclick=()=>c.style.width=c.style.width==='100%'?'220%':'100%';
onde.querySelector('#pa').onclick=()=>{if(atual>0){atual--;desenha()}};onde.querySelector('#pp').onclick=()=>{if(atual<doc.numPages-1){atual++;desenha()}}};await desenha()}
catch(e){onde.innerHTML='<p class="mu">Não consegui abrir a página.</p>'}}
function faz(modo){const p=pega('prova_v1',null);if(!p)return verProvas();
if(!(p.v>=VERSAO_LEITOR))rele(p).then(ok=>{if(ok&&$('#questao'))faz(modo)});const s1=secoes(p.q),s2=separaGerais(p.q),s3=figuras(p.q);if(s1||s2||s3)guarda('prova_v1',p);const q=p.q[p.i],feitas=respondidas(p),total=valem(p).length,fora=!!(p.x&&p.x[q.n]),y=scrollY,fim=p.q[p.q.length-1].n;
tela('inicio',p.nome,'Simulado',`<span class="pl">Questão ${q.n} de ${fim}</span><span class="pl">${feitas} de ${total} respondidas</span>${total<p.q.length?`<span class="pl">${p.q.length-total} excluída(s)</span>`:''}`);
$('#home').innerHTML=`<button class="opt" id="sai">← Sair (fica salvo)</button><div id="questao">${q.mat?`<p class="mu">${escH(q.mat)}</p>`:''}
${q.ctx?`<details open class="card"><summary>📄 Texto de apoio</summary><p style="white-space:pre-line">${escH(q.ctx)}</p></details>`:''}
<div id="figura"></div>
${fora?'<div class="card warn">🚫 Questão excluída: não conta no resultado.</div>':''}<div class="card"><p style="white-space:pre-line"><b>${q.n}.</b> ${q.falha?'Não consegui separar o texto desta questão. Abra a página abaixo, leia e marque a letra.':escH(q.en)}</p></div>
${q.alt.map((a,i)=>{const l='ABCDE'[i];return`<button class="opt${p.r[q.n]===l?' on':''}" data-l="${l}">${p.r[q.n]===l?'● ':''}<b>${l})</b> ${q.falha?'(ver na página)':escH(a)}</button>`}).join('')}</div>
<div class="navq"><button class="opt" id="ant">← Anterior</button><button class="opt" id="prox">Próxima →</button></div>
<button class="opt" id="verpg" hidden>📄 Ver a página original</button><div id="pagina"></div>
<button class="opt" id="excl">${fora?'↩ Voltar a contar esta questão':'🚫 Excluir esta questão'}</button>
<button class="opt on" id="fim">Terminar e ver o resultado</button>
<button class="opt" id="zera">🔄 Zerar respostas e começar de novo</button>`;
/* marcar não mexe na tela; trocar de questão leva ao começo dela */
if(modo==='marcou')scrollTo(0,y);else if(modo==='trocou')$('#questao').scrollIntoView();
mostraFigura(p,q);
pegaPdf(p.id).then(arq=>{const b=$('#verpg');if(!arq||!b)return;b.hidden=false;b.onclick=()=>mostraPagina(arq,q.pg||0,$('#pagina'));if(q.falha)b.click()});
const vai=i=>{p.i=Math.max(0,Math.min(p.q.length-1,i));guarda('prova_v1',p);faz('trocou')};
$('#home').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{p.r[q.n]=b.dataset.l;guarda('prova_v1',p);faz('marcou')});
$('#zera').onclick=()=>{const b=$('#zera');if(!b.dataset.c){b.dataset.c=1;b.textContent='Toque de novo: apaga respostas e traz de volta as excluídas';return}p.r={};p.x={};p.i=0;guarda('prova_v1',p);faz('trocou')};
$('#excl').onclick=()=>{exclui(p,q.n);faz('marcou')};$('#sai').onclick=verProvas;$('#ant').onclick=()=>vai(p.i-1);$('#prox').onclick=()=>vai(p.i+1);
$('#fim').onclick=()=>{const b=$('#fim');if(feitas<total&&!b.dataset.c){b.dataset.c=1;b.textContent=`Faltam ${total-feitas}. Toque de novo para terminar`;return}resultado()}}
/* questões que ele excluiu (p.x) não entram em nenhuma conta */
const valem=p=>p.q.filter(q=>!(p.x&&p.x[q.n]));
const respondidas=p=>valem(p).filter(q=>p.r[q.n]).length;
function exclui(p,n){p.x=p.x||{};if(p.x[n])delete p.x[n];else p.x[n]=1;guarda('prova_v1',p)}
function diagnostico(p){const val=valem(p).filter(q=>p.g[q.n]&&'ABCDE'.includes(p.g[q.n])),m={},a={};let ok=0;
val.forEach(q=>{const certo=p.r[q.n]===p.g[q.n],id=assunto(q),k=q.mat||(id?DISC[acha(id).d].nome:'Outras questões');if(certo)ok++;
m[k]=m[k]||[0,0];m[k][1]++;if(certo)m[k][0]++;
const c=id||k;a[c]=a[c]||{id,nome:id?nomeTop(id):k+' (assunto não identificado)',ok:0,t:0};a[c].t++;if(certo)a[c].ok++});
return{id:p.id,nome:p.nome,data:chaveDia(),ok,total:val.length,pc:pct(ok,val.length),mat:Object.entries(m).map(([k,[x,t]])=>[k,x,t]),ass:Object.values(a)}}
const cor=p=>p>=70?'ok':p>=50?'wn':'er';
function quadro(d){const ass=(d.ass||[]).map(x=>({...x,pc:pct(x.ok,x.t)})).sort((a,b)=>a.pc-b.pc||b.t-a.t);
const bloco=(titulo,l,vazio)=>`<h2>${titulo}</h2>${l.length?l.map(x=>`<div class="card"><div class="lin"><span>${escH(x.nome)}</span><b style="color:var(--${cor(x.pc)})">${x.ok} de ${x.t}</b></div>${x.id&&x.pc<70&&TOPICOS[x.id]?`<button class="opt" data-n="${x.id}">📖 Estudar este assunto</button>`:''}</div>`).join(''):`<div class="card mu">${vazio}</div>`}`;
return`<div class="card"><div class="lin"><b>Seu aproveitamento</b><span>${d.pc}% (${d.ok} de ${d.total})</span></div><div class="barra"><i style="width:${d.pc}%;background:var(--${cor(d.pc)})"></i></div><p class="mu">${d.pc>=80?'Nível forte.':d.pc>=50?'No caminho, mas precisa reforçar.':'Precisa reforçar a base.'}</p></div>
${bloco('🔴 Pontos fracos',ass.filter(x=>x.pc<50),'Nenhum assunto abaixo de 50%.')}
${ass.some(x=>x.pc>=50&&x.pc<70)?bloco('🟡 Atenção',ass.filter(x=>x.pc>=50&&x.pc<70),''):''}
${bloco('💪 Pontos fortes',ass.filter(x=>x.pc>=70).reverse(),'Ainda nenhum assunto com 70% ou mais.')}
<h2>Por matéria</h2><div class="card">${(d.mat||[]).map(([k,x,t])=>`<div class="lin"><span>${escH(k)}</span><b>${pct(x,t)}%</b></div><div class="barra"><i style="width:${pct(x,t)}%;background:var(--${cor(pct(x,t))})"></i></div><small class="mu">${x} de ${t}</small>`).join('')}</div>
<p class="mu">O assunto de cada questão é uma estimativa do app, pela comparação com o conteúdo dele. Com 1 ou 2 questões, o ponto forte ou fraco é só um indício.</p>`}
/* excluir pede um segundo toque, para não apagar sem querer */
function confirma(b,faz){b.onclick=()=>{if(b.dataset.c)return faz();b.dataset.c=1;b.textContent='Toque de novo para excluir';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent=b.dataset.t}},4000)};b.dataset.t=b.textContent}
const apagaProva=()=>{try{localStorage.removeItem('prova_v1');indexedDB.deleteDatabase('rumo_pdf')}catch(e){}};
function apagaSim(i){const h=pega('testes_v1',[]),x=h.splice(i,1)[0],p=pega('prova_v1',null);guarda('testes_v1',h);if(x&&p&&x.id&&p.id===x.id)apagaProva()}
const cartoesSim=h=>h.map((x,i)=>`<div class="card"><button class="lin" data-hi="${i}"><span>${escH(x.nome)}<br><small class="mu">${br(x.data)} · ${x.ok} de ${x.total} · ver diagnóstico</small></span><b style="color:var(--${cor(x.pc)})">${x.pc}%</b></button><button class="opt" data-del="${i}">🗑 Excluir</button></div>`).reverse().join('');
function ligaLista(volta){const h=pega('testes_v1',[]);$('#home').querySelectorAll('[data-hi]').forEach(b=>b.onclick=()=>verAntigo(+b.dataset.hi,volta));
$('#home').querySelectorAll('[data-del]').forEach(b=>confirma(b,()=>{apagaSim(+b.dataset.del);volta()}))}
function verAntigo(i,volta){const d=pega('testes_v1',[])[i];if(!d)return volta();tela('desempenho',d.nome,'Diagnóstico','');
$('#home').innerHTML=`<button class="opt" id="volta">← Voltar</button>${quadro(d)}<button class="opt" id="del">🗑 Excluir este simulado</button>`;liga();$('#volta').onclick=()=>{volta();scrollTo(0,0)};confirma($('#del'),()=>{apagaSim(i);volta()})}
/* desempenho somando todos os simulados */
function verSimulados(){const h=pega('testes_v1',[]);const ok=h.reduce((a,x)=>a+x.ok,0),t=h.reduce((a,x)=>a+x.total,0),m={},a={};
h.forEach(x=>{(x.mat||[]).forEach(([k,c,n])=>{const u=k.toUpperCase();m[u]=m[u]||[k,0,0];m[u][1]+=c;m[u][2]+=n});(x.ass||[]).forEach(y=>{const k=y.id||y.nome;a[k]=a[k]||{id:y.id,nome:y.nome,ok:0,t:0};a[k].ok+=y.ok;a[k].t+=y.t})});
tela('desempenho','Desempenho nos simulados','Seus números',h.length?`<span class="pl">${h.length} simulado(s)</span><span class="pl ok">✔ ${ok}</span><span class="pl er">✘ ${t-ok}</span>`:'');
if(!h.length){$('#home').innerHTML='<button class="opt" data-h="desempenho">← Desempenho</button><div class="card mu">Nenhum simulado corrigido ainda.</div><button class="opt on" data-h="provas">📝 Fazer um simulado</button>';return liga()}
const ult=h[h.length-1].pc,dif=h.length>1?ult-h[h.length-2].pc:null;
$('#home').innerHTML=`<button class="opt" data-h="desempenho">← Desempenho</button>
<div class="tres"><div class="card"><b>${pct(ok,t)}%</b><small>média geral</small></div><div class="card"><b>${Math.max(...h.map(x=>x.pc))}%</b><small>melhor</small></div><div class="card"><b style="color:var(--${cor(ult)})">${ult}%</b><small>último</small></div></div>
<h2>Evolução</h2><div class="card">${h.slice(-10).map(x=>`<div class="lin"><span>${escH(x.nome)} <small class="mu">${br(x.data)}</small></span><b>${x.pc}%</b></div><div class="barra"><i style="width:${x.pc}%;background:var(--${cor(x.pc)})"></i></div>`).join('')}<p class="mu">${dif===null?'Com o segundo simulado dá para comparar.':dif>0?`Subiu ${dif} ponto(s) em relação ao anterior.`:dif<0?`Caiu ${-dif} ponto(s) em relação ao anterior.`:'Igual ao anterior.'}</p></div>
<h2>Somando todos os simulados</h2>${quadro({ok,total:t,pc:pct(ok,t),mat:Object.values(m),ass:Object.values(a)})}
<h2>Seus simulados</h2>${cartoesSim(h)}<button class="opt on" data-h="provas">📝 Fazer outro simulado</button>`;liga();ligaLista(verSimulados)}
function resultado(){const p=pega('prova_v1',null);if(!p)return verProvas();const s1=secoes(p.q),s2=separaGerais(p.q);if(s1||s2)guarda('prova_v1',p);const d=diagnostico(p),sai=p.q.filter(q=>p.x&&p.x[q.n]),val=valem(p).filter(q=>p.g[q.n]&&'ABCDE'.includes(p.g[q.n]));
/* o diagnóstico fica salvo sozinho; corrigir o gabarito atualiza o mesmo registro */
const h=pega('testes_v1',[]).filter(x=>x.id!==p.id||!p.id);guarda('testes_v1',d.total?h.concat(d).slice(-30):h);
tela('inicio','Diagnóstico',p.nome,d.total?`<span class="pl ok">✔ ${d.ok}</span><span class="pl er">✘ ${d.total-d.ok}</span>`:'');
$('#home').innerHTML=`${d.total?`${quadro(d)}${d.total<valem(p).length?`<p class="mu">${valem(p).length-d.total} questão(ões) sem gabarito ou anuladas não contaram.</p>`:''}
<h2>O que você errou</h2>${val.filter(q=>p.r[q.n]!==p.g[q.n]).map(q=>{const id=assunto(q);return`<details class="card"><summary>Questão ${q.n}: marcou ${p.r[q.n]||'nada'}, certa ${p.g[q.n]}</summary>${id?`<p class="mu">Assunto provável: ${escH(nomeTop(id))}</p>`:''}<p style="white-space:pre-line">${escH(q.en)}</p>${q.alt.map((a,i)=>`<p class="mu">${'ABCDE'[i]}) ${escH(a)}</p>`).join('')}<button class="opt" data-x="${q.n}">🚫 Excluir esta questão</button></details>`}).join('')||'<div class="card mu">Nenhum erro.</div>'}
<button class="opt on" id="salva">Encerrar simulado</button>`:`<div class="card warn">${sai.length&&Object.keys(p.g).length?'Nenhuma questão para corrigir: as que têm gabarito foram excluídas.':'Falta o gabarito para corrigir.'}</div>`}
${sai.length?`<div class="card"><b>Excluídas (não contam)</b>${sai.map(q=>`<button class="opt" data-x="${q.n}">↩ Voltar a contar a questão ${q.n}</button>`).join('')}</div>`:''}
<div class="card"><b>${d.total?'Corrigir o gabarito':'Cole o gabarito'}</b><textarea id="tg" rows="4" placeholder="1A 2C 3E ...">${textoGab(p.g)}</textarea><button class="opt" id="recalc">Corrigir de novo</button></div>
<button class="opt" id="volta">← Voltar às questões</button>`;liga();
$('#home').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const y=scrollY;exclui(p,+b.dataset.x);resultado();scrollTo(0,y)});
$('#recalc').onclick=()=>{p.g=lerGabarito($('#tg').value);guarda('prova_v1',p);resultado();scrollTo(0,0)};$('#volta').onclick=()=>faz();
if($('#salva'))$('#salva').onclick=()=>{apagaProva();verProvas();scrollTo(0,0)}}

;
/* ---------- conta e sincronização: o progresso de cada pessoa vai e volta entre os aparelhos dela ---------- */
const SUPA_URL='https://tzbmbfhzgyjosjbfamew.supabase.co',SUPA_K='sb_publishable_H8ytP1ReaUT2Kp8wYzNgNQ_eejrAEj_';
const temConta=()=>location.hostname.endsWith('.github.io')||location.hostname==='localhost';
/* só as chaves deste app: outros apps do mesmo endereço ficam intocados */
const chavesSync=()=>['concursos_v1','ativo_v1','plano_v1','tempo_v1','junto_v1','folgas_v1','revisoes_v1','hist_v1','meta_v1','ultimo_v1','fixo_v2','prova_v1','testes_v1',...Object.values(TOPICOS).map(t=>t.chave)];
const conta=()=>pega('rumo_conta',null);
let SINC=null,AVISO='',SINCOU=false;
function avisa(t){AVISO=t;const e=$('#sinc');if(e)e.textContent=t}
async function pede(caminho,op={}){const r=await fetch(SUPA_URL+caminho,{...op,headers:{apikey:SUPA_K,'Content-Type':'application/json',...op.headers}});
if(!r.ok){const e=new Error('http '+r.status);e.status=r.status;throw e}const t=await r.text();return t?JSON.parse(t):null}
const sessao=d=>({email:d.user.email,uid:d.user.id,access:d.access_token,refresh:d.refresh_token,exp:Date.now()+d.expires_in*1000});
async function token(){let c=conta();if(Date.now()<c.exp-60000)return c.access;
try{c=sessao(await pede('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:c.refresh})}))}
catch(e){if(e.status===400||e.status===401)e.entrar=true;throw e}guarda('rumo_conta',c);return c.access}
const ler=(t,vazio)=>{try{return JSON.parse(t)??vazio}catch(e){return vazio}};
/* primeira vez num aparelho: junta o que está nele com o que está na conta, sem apagar nenhum dos lados */
function une(k,L,R){if(L===null)return R;if(R===null)return L;const a=ler(L,null),b=ler(R,null);if(a===null)return R;if(b===null)return L;
if(Array.isArray(a)&&Array.isArray(b)){const m=new Map();a.concat(b).forEach((x,i)=>m.set(x&&x.id!==undefined?x.id:typeof x==='string'?x:'s'+i,x));return JSON.stringify([...m.values()])}
if(k==='hist_v1'){const o={...a};for(const d in b)o[d]=o[d]?[Math.max(o[d][0],b[d][0]),Math.max(o[d][1],b[d][1])]:b[d];return JSON.stringify(o)}
if(k==='prova_v1')return Object.keys(a.r||{}).length>Object.keys(b.r||{}).length?L:R;
if(typeof a==='object'&&typeof b==='object'){const o={...a,...b};for(const s of['r','f','e'])if(a[s]||b[s])o[s]={...a[s],...b[s]};return JSON.stringify(o)}
return R}
/* lista de concursos alterada nos dois lados: junta por concurso, para um aparelho atrasado não apagar o que o outro criou */
/* revisões marcadas em dois aparelhos: ficam as dos dois */
function uneRev(L,R){const a=ler(L,{})||{},b=ler(R,{})||{},o={...b,...a};for(const t in o)if(a[t]&&b[t])o[t]={em:a[t].em<b[t].em?a[t].em:b[t].em,ok:{...b[t].ok,...a[t].ok}};return JSON.stringify(o)}
function une3(B,L,R){const b=ler(B,[])||[],l=ler(L,null),r=ler(R,null);if(!Array.isArray(l))return R;if(!Array.isArray(r))return L;
const mapa=a=>new Map(a.map(x=>[x.id,x])),mb=mapa(b),ml=mapa(l),mr=mapa(r),out=[];
for(const id of new Set([...ml.keys(),...mr.keys()])){const x=ml.get(id),y=mr.get(id),o=mb.get(id),ig=(p,q)=>JSON.stringify(p)===JSON.stringify(q);
if(x&&y)out.push(o&&ig(x,o)?y:x);else{const z=x||y;if(!o||!ig(z,o))out.push(z)}}
return JSON.stringify(out)}
/* o mesmo cronograma mudou nos dois lados: o que foi marcado como feito no outro aparelho continua feito */
function juntaFeitos(B,v,R){const b=ler(B,[])||[],l=ler(v,[])||[],r=ler(R,[])||[];
l.forEach(c=>{const o=r.find(x=>x.id===c.id),ant=b.find(x=>x.id===c.id);if(!c.plano||!o||!o.plano)return;
const antes=new Set(((ant&&ant.plano&&ant.plano.itens)||[]).filter(x=>x.feito&&!x.rev).map(chaveBloco)),s=c.plano.sobra||[];
o.plano.itens.filter(x=>x.feito&&!x.rev&&!antes.has(chaveBloco(x))).forEach(x=>{const k=chaveBloco(x),meu=c.plano.itens.find(y=>!y.rev&&chaveBloco(y)===k);
if(meu)meu.feito=true;else{c.plano.itens.push({...x});const j=s.findIndex(y=>chaveBloco(y)===k);if(j>=0)s.splice(j,1)}})});return JSON.stringify(l)}
const mudouAqui=()=>{const c=conta(),base=pega('rumo_base',null);if(!c)return false;if(!base||base.uid!==c.uid)return true;return chavesSync().some(k=>localStorage.getItem(k)!==(base.dados[k]??null))};
function sincroniza(){if(!temConta()||!conta())return Promise.resolve(false);return SINC||(SINC=faz_sinc().finally(()=>SINC=null))}
async function faz_sinc(){const uid=conta().uid;try{avisa('Sincronizando...');
const h={Authorization:'Bearer '+await token()},linha=await pede('/rest/v1/rumo_progresso?select=dados&user_id=eq.'+uid,{headers:h});
if(!conta()||conta().uid!==uid)return false;
const remoto=linha[0]?linha[0].dados:{},base=pega('rumo_base',null),primeira=!base||base.uid!==uid,novo={...remoto},igual={};let chegou=false;
for(const k of chavesSync()){const L=localStorage.getItem(k),R=remoto[k]??null;
/* depois da primeira vez: quem mudou desde a última sincronização vale; se os dois mudaram, vale este aparelho */
const B=primeira?null:base.dados[k]??null,v=L===R?L:primeira?une(k,L,R):L===B?R:k==='concursos_v1'&&R!==B?juntaFeitos(B,une3(B,L,R),R):k==='revisoes_v1'&&R!==B?uneRev(L,R):L;
if(v!==L){v===null?localStorage.removeItem(k):localStorage.setItem(k,v);chegou=true}
if(v===null)delete novo[k];else{novo[k]=v;igual[k]=v}}
const chaves=new Set([...Object.keys(novo),...Object.keys(remoto)]);
if([...chaves].some(k=>novo[k]!==remoto[k]))await pede('/rest/v1/rumo_progresso?on_conflict=user_id',{method:'POST',headers:{...h,Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:uid,dados:novo,atualizado_em:new Date().toISOString()})});
guarda('rumo_base',{uid,dados:igual});SINCOU=true;setTimeout(()=>{if(typeof atualizaAtraso==='function')atualizaAtraso()},0);
if(typeof sincRevTela==='function')sincRevTela();
avisa('Sincronizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}));
/* redesenha a tela com o que chegou, sem interromper quem está digitando ou fazendo simulado */
if(chegou&&!/^#(provas|plano|concurso|conta)$/.test(location.hash)&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))rota();
return true}
catch(e){avisa(e.entrar?'Sua sessão venceu: saia e entre de novo':navigator.onLine?'Não consegui sincronizar. Tento de novo já já.':'Sem internet. Sincroniza quando voltar.');return false}}
async function sair(forcar){const ok=await sincroniza()&&!mudouAqui();if(!ok&&!forcar)return false;
try{await pede('/auth/v1/logout?scope=local',{method:'POST',headers:{Authorization:'Bearer '+conta().access}})}catch(e){}
chavesSync().concat('rumo_conta','rumo_base').forEach(k=>localStorage.removeItem(k));AVISO='';return true}
function cartaoConta(){if(!temConta())return'';const c=conta();return c?`<button class="lin" data-h="conta"><span>☁️ ${escH(c.email)}<br><small class="mu" id="sinc">${AVISO||'Toque para trocar de conta'}</small></span><b>›</b></button>`:'<button class="opt" data-h="conta">☁️ Entrar para sincronizar celular e tablet</button>'}
function verConta(){const c=temConta()&&conta();tela('inicio','Minha conta','Sincronização',c?`<span class="pl">${escH(c.email)}</span>`:'');
if(!temConta()){$('#home').innerHTML='<div class="card">A sincronização funciona no app instalado pelo link do GitHub.</div>';return}
if(c){$('#home').innerHTML=`<button class="opt" data-h="inicio">← Início</button><div class="card"><p class="mu" id="sinc">${AVISO||'Conectado.'}</p><button class="opt on" id="agora">🔄 Sincronizar agora</button><button class="opt" id="sai">Sair desta conta</button><p class="mu" id="msg">Ao sair, o progresso é enviado e sai deste aparelho. Ele volta quando você entrar de novo.</p></div>`;liga();
$('#agora').onclick=sincroniza;
$('#sai').onclick=async()=>{const b=$('#sai'),forcar=!!b.dataset.f;b.disabled=true;if(await sair(forcar)){location.hash='inicio';rota();return}
b.disabled=false;if(!forcar&&/sessão venceu/.test(AVISO)){b.dataset.f=1;b.textContent='Sair assim mesmo (perde o que não foi enviado)'}
$('#msg').textContent='Não saí: ainda há progresso que não foi enviado. Confira a internet e tente de novo.'};return}
$('#home').innerHTML=`<button class="opt" data-h="inicio">← Início</button><form class="card" id="entra"><b>Entrar</b><p class="mu">Cada pessoa usa a própria conta. O que já foi estudado neste aparelho sem entrar vai para a conta que entrar agora.</p><input type="text" id="em" inputmode="email" autocapitalize="none" autocomplete="username" placeholder="E-mail" aria-label="E-mail"><input type="password" id="se" autocomplete="current-password" placeholder="Senha" aria-label="Senha"><button class="opt on" id="ok">Entrar</button><p class="mu" id="msg"></p></form>`;liga();
$('#entra').onsubmit=async e=>{e.preventDefault();const b=$('#ok'),m=$('#msg');b.disabled=true;m.textContent='Entrando...';
try{const d=await pede('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:$('#em').value.trim(),password:$('#se').value})});guarda('rumo_conta',sessao(d));await sincroniza();location.hash='inicio';rota()}
catch(x){b.disabled=false;m.textContent=x.status===400?'E-mail ou senha errados.':'Não consegui entrar. Confira a internet.'}}}
if(temConta()){setTimeout(sincroniza,0);addEventListener('online',sincroniza);document.addEventListener('visibilitychange',sincroniza);
setInterval(()=>{if(!document.hidden&&mudouAqui())sincroniza()},15000)}

;
const $=s=>document.querySelector(s);let K,S,Q,TEMA,FL,MAPA;
const le=k=>{let s={};try{s=JSON.parse(localStorage.getItem(k))||{}}catch(e){}s.r=s.r||{};s.f=s.f||{};s.e=s.e||{};return s};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const hoje=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const INT=[1,3,7];
const pend=()=>Q.filter(q=>S.e[q.id]);
const vencidas=()=>pend().filter(q=>S.e[q.id].due<=hoje());
function registra(q,ok,marcou){anota(ok);S.r[q.id]=ok;const e=S.e[q.id];
if(!ok)S.e[q.id]={n:(e?e.n:0)+1,st:0,due:hoje(),m:marcou};
else if(e&&e.due<=hoje()){e.st++;if(e.st>INT.length-1)delete S.e[q.id];else e.due=hoje()+INT[e.st-1]}
save();placar()}
function placar(){const v=Object.values(S.r),ac=v.filter(Boolean).length,er=v.length-ac,n=Q.length||1;$('#placar').innerHTML=`<div class="medidor"><i class="c" style="width:${ac/n*100}%"></i><i class="e" style="width:${er/n*100}%"></i></div><span class="pl ok">✔ ${ac}</span><span class="pl er">✘ ${er}</span><span class="pl">${v.length} de ${Q.length}</span>${v.length?`<span class="pl">${Math.round(ac/v.length*100)}%</span>`:''}`}
function arvore(){desenhar($('#arv'),MAPA)}
let filtro='todas',pos=0,lista=[],cortes={};
const FILT={todas:['Todas',()=>true],erros:['Só erradas',q=>!!S.e[q.id]],dif:['🔥 Difíceis',q=>!!q.dif],novas:['Não feitas',q=>!(q.id in S.r)]};
function monta(f){filtro=f;const b=$('#fb_b').value,t=$('#fb_t').value;
abre(Q.filter(q=>FILT[f][1](q)&&(!b||q.b===b)&&(!t||q.t===t)));
if(f==='todas'){const i=lista.findIndex(q=>!(q.id in S.r));if(i>0){pos=i;mostra()}}}
function abre(l){lista=l;pos=0;cortes={};chips();mostra()}
function chips(){$('#filtros').innerHTML='';for(const k in FILT){const b=document.createElement('button');b.textContent=FILT[k][0]+(k==='erros'?` (${pend().length})`:'');if(k===filtro)b.className='on';b.onclick=()=>monta(k);$('#filtros').appendChild(b)}}
function mostra(){const box=$('#qbox');
if(pos>=lista.length){box.innerHTML=`<div class="card">${lista.length?'Fim desta lista. Escolha outro filtro ou veja a aba Revisão.':'Nenhuma questão neste filtro.'}</div>`+(lista.length?'<button class="opt" id="ini">Voltar ao começo</button>':'');if(lista.length)$('#ini').onclick=()=>{pos=0;mostra()};return}
const q=lista[pos];let o;
if(q.f==='CE')o=[{t:'Certo',ok:q.v},{t:'Errado',ok:!q.v}];
else{o=q.o.slice(1).map(t=>({t,ok:false}));const p=(q.pos+(S.e[q.id]?S.e[q.id].n:0))%5;o.splice(p,0,{t:q.o[0],ok:true})}
box.innerHTML=`<div class="card"><div class="mu">${pos+1} de ${lista.length} · ${q.dif?'🔥 difícil · ':''}estilo ${q.b} · ${TEMA[q.t][0]}</div><p>${q.e}</p><div id="os"></div><div id="fbk"></div></div><div class="row"><button id="ant"${pos?'':' disabled'}>← Anterior</button><button id="prox">Próxima →</button></div>`;
const botoes=[];let respondida=false;
o.forEach((x,n)=>{const L=q.f==='CE'?(n?'E':'C'):'ABCDE'[n],d=document.createElement('div');d.className='al';
const b=document.createElement('button');b.className='opt';b.innerHTML=`<b>${L}</b><span>${x.t}</span>`;d.appendChild(b);botoes.push(b);
const chave=q.id+':'+x.t;
if(q.f==='ME'){const z=document.createElement('button');z.className='tz';z.textContent='✂';z.setAttribute('aria-label','Eliminar alternativa '+L);if(cortes[chave])d.classList.add('cut');z.onclick=()=>{if(respondida)return;cortes[chave]=!cortes[chave];d.classList.toggle('cut')};d.appendChild(z)}
b.onclick=()=>{if(respondida||d.classList.contains('cut'))return;respondida=true;botoes.forEach((c,i)=>{c.disabled=true;c.parentNode.classList.remove('cut');if(o[i].ok)c.classList.add('r')});if(!x.ok)b.classList.add('w');registra(q,x.ok,x.t);chips();
$('#fbk').innerHTML=`<div class="fb"><b>${x.ok?'Acertou.':'Errou.'}</b> ${q.c}</div>`};
$('#os').appendChild(d)});
$('#ant').onclick=()=>{pos--;mostra()};$('#prox').onclick=()=>{pos++;mostra()}}
function sel(id,rot,vals){$(id).innerHTML=`<option value="">${rot}</option>`+vals.map(([v,n])=>`<option value="${v}">${n}</option>`).join('');$(id).onchange=()=>monta(filtro)}
function vai(l){filtro='erros';$('#fb_b').value='';$('#fb_t').value='';abre(l);aba('quest');scrollTo(0,0)}
function cartaoErro(q){const e=S.e[q.id];return`<div class="card erro"><div class="mu">estilo ${q.b} · errou ${e.n} vez${e.n>1?'es':''} · ${e.due<=hoje()?'revisar hoje':'volta em '+(e.due-hoje())+' dia(s)'}</div><p>${q.e}</p>${e.m?`<div class="mk ruim">✘ Você marcou: ${e.m}</div>`:''}<div class="mk bom">✔ Resposta certa: ${q.f==='CE'?(q.v?'Certo':'Errado'):q.o[0]}</div><p><b>Por quê:</b> ${q.c}</p></div>`}
function plano(){const p=pend(),v=vencidas(),box=$('#plano');
if(!p.length){box.innerHTML='<div class="card">Seu caderno de erros está vazio. Responda questões: cada erro entra aqui, com a explicação, e vira revisão.</div>';return}
const g={};p.forEach(q=>(g[q.t]=g[q.t]||[]).push(q));
const ord=Object.entries(g).sort((a,b)=>b[1].length-a[1].length),par={};
ord.forEach(([t])=>par[t]=Q.filter(q=>q.t===t&&!(q.id in S.r)).slice(0,10));
box.innerHTML=ord.map(([t,l])=>`<h2>${TEMA[t][0]}: ${l.length} erro${l.length>1?'s':''}</h2><div class="card warn"><b>Guarde esta regra</b><br>${TEMA[t][1]}</div>${l.map(cartaoErro).join('')}<button class="opt on" data-r="${t}">Refazer ${l.length>1?'estas '+l.length:'esta questão'}</button>${par[t].length?`<button class="opt" data-p="${t}">Treinar mais ${par[t].length} desse assunto</button>`:''}`).join('')+`<button class="opt" id="ler">📖 Reler a teoria</button><p class="mu">Cada erro sai do caderno depois de 3 acertos em revisão: no dia, 1 dia depois e 3 dias depois.${v.length?'':' Nada vencido hoje.'}</p>${v.length>1?`<button class="opt" id="hj">Revisar todas as ${v.length} de hoje</button>`:''}`;
box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>vai(g[b.dataset.r]));
box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{vai(par[b.dataset.p]);filtro='todas';chips()});
$('#ler').onclick=()=>{aba('teoria');scrollTo(0,0)};
if($('#hj'))$('#hj').onclick=()=>vai(v.slice().sort((a,b)=>S.e[b.id].n-S.e[a.id].n))}
let fi=0,verso=false,fila=[];
function flash(){const i=fila[fi%fila.length];$('#fn').textContent=`Cartão ${fi%fila.length+1} de ${FL.length}. Toque para virar.`;$('#flash').textContent=FL[i][verso?1:0]}
$('#flash').onclick=()=>{verso=!verso;flash()};
for(const[id,d]of[['sim',1],['nao',-1]])$('#'+id).onclick=()=>{const i=fila[fi%fila.length];S.f[i]=(S.f[i]||0)+d;if(d<0)fila.splice((fi%fila.length)+4,0,i);fi++;verso=false;save();flash()};
function aba(v){document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));document.querySelectorAll('#aula section').forEach(s=>s.hidden=s.id!==v);if(v==='rev')plano()}
$('#nav').onclick=e=>{if(e.target.dataset.v)aba(e.target.dataset.v)};
let disc=0;
const acha=n=>{const d=DISC.findIndex(x=>x.ids.includes(n));return{d,i:DISC[d].ids.indexOf(n)}};
function abrir(n){tela('aula');guarda('ultimo_v1',n);const t=TOPICOS[n];K=t.chave;S=le(K);Q=t.questoes;TEMA=t.temas;FL=t.flash;MAPA=t.mapa;
const{d,i}=acha(n);disc=d;$('#tit').textContent=DISC[d].nomes[i];$('#sobre').textContent=DISC[d].nome+' · tópico '+(i+1);
$('#teoria').innerHTML=t.teoria+'<h2>Aulas e materiais (grátis)</h2><div class="card">'+t.videos.map(([nome,id])=>`<p><a href="${id.startsWith('http')?id:'https://www.youtube.com/watch?v='+id}" target="_blank" rel="noopener">▶ ${nome}</a></p>`).join('')+'</div>';
arvore();sel('#fb_b','Todas as bancas',[...new Set(Q.map(q=>q.b))].sort().map(b=>[b,b]));sel('#fb_t','Todos os assuntos',Object.entries(TEMA).map(([k,v])=>[k,v[0]]));
fi=0;verso=false;fila=FL.map((_,i)=>i).sort((a,b)=>(S.f[a]||0)-(S.f[b]||0));placar();monta('todas');flash();aba('teoria');scrollTo(0,0)}
function rota(){const h=location.hash,m=h.match(/^#t(\d+)$/);if(m&&TOPICOS[m[1]])return abrir(+m[1]);
const d=h.match(/^#d(\d+)$/);if(d&&DISC[d[1]])return verDisc(+d[1]);
({'#materias':verMaterias,'#plano':verPlano,'#concurso':verConcurso,'#provas':verProvas,'#conta':verConta,'#simulados':verSimulados,'#erros':verErros,'#desempenho':verDesempenho}[h]||verInicio)()}
$('#volta').onclick=()=>{location.hash='d'+disc};addEventListener('hashchange',rota);rota();

;
/* revisão do Gran: o PDF que você baixou é lido no aparelho e vira uma tela de leitura; nada do Gran vai para o repositório */
const bancoRev=()=>new Promise((ok,erro)=>{const r=indexedDB.open('rumo_gran',1);r.onupgradeneeded=()=>r.result.createObjectStore('rev',{keyPath:'id',autoIncrement:true}).createIndex('t','t');r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error)});
async function opRev(modo,f){const b=await bancoRev();return new Promise((ok,erro)=>{const tx=b.transaction('rev',modo),r=f(tx.objectStore('rev'));tx.oncomplete=()=>{b.close();ok(r.result)};tx.onerror=tx.onabort=()=>{b.close();erro(tx.error)}})}
/* linhas do PDF -> títulos, parágrafos e listas; tira cabeçalho, rodapé, número de página e linhas com CPF ou e-mail */
async function lePdfRev(arq){await carregaPdf();
const doc=await pdfjsLib.getDocument({data:new Uint8Array(await arq.arrayBuffer()),isEvalSupported:false}).promise,pags=[];
for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),alto=pg.view[3],c=await pg.getTextContent(),linhas=[];
c.items.forEach(x=>{if(!x.str.trim())return;const y=x.transform[5],h=Math.abs(x.transform[3])||x.height||10;let l=linhas.find(l=>Math.abs(l.y-y)<h*.5);if(!l)linhas.push(l={y,h:0,p:[],borda:y>alto*.93||y<alto*.07});l.h=Math.max(l.h,h);l.p.push({x:x.transform[4],w:x.width,s:x.str})});
linhas.sort((a,b)=>b.y-a.y);linhas.forEach(l=>{l.p.sort((a,b)=>a.x-b.x);let fim=null,s='';l.p.forEach(p=>{if(fim!==null&&p.x-fim>l.h*.18&&!s.endsWith(' '))s+=' ';s+=p.s;fim=p.x+p.w});l.s=s.replace(/\s+/g,' ').trim();
const cel=[];let f=null;l.p.forEach(p=>{if(f===null||p.x-f>l.h*1.4)cel.push({x:p.x,s:p.s});else{const c=cel[cel.length-1];c.s+=(p.x-f>l.h*.18?' ':'')+p.s}f=p.x+p.w});
cel.forEach(c=>c.s=c.s.replace(/\s+/g,' ').trim());if(cel.length>1&&(cel[0].s.length<=3&&!/[A-Za-zÀ-ÿ]{2}/.test(cel[0].s)))cel.splice(0,2,{x:cel[0].x,s:cel[0].s+' '+cel[1].s});l.cel=cel});pags.push(linhas)}
const chave=s=>s.replace(/\d+/g,'#'),vezes={};pags.forEach(p=>new Set(p.map(l=>chave(l.s))).forEach(k=>vezes[k]=(vezes[k]||0)+1));
const todas=pags.flatMap(p=>p.filter(l=>!(l.borda&&pags.length>2&&vezes[chave(l.s)]>pags.length*.6)&&!/\d{3}\.?\d{3}\.?\d{3}-\d{2}|\S+@\S+\.\w+/.test(l.s)&&!/^(p[áa]gina\s*)?\d+(\s*(de|\/)\s*\d+)?$/i.test(l.s)));
const alt=todas.map(l=>Math.round(l.h)).sort((a,b)=>a-b)[Math.floor(todas.length/2)]||10,out=[];let ant=null;
let tab=null;
const coluna=x=>tab.x.reduce((m,v,i)=>Math.abs(v-x)<Math.abs(tab.x[m]-x)?i:m,0);
todas.forEach((l,i)=>{const prox=todas[i+1];
if(tab){const gap=ant.y-l.y,cabe=l.cel.every(c=>Math.abs(tab.x[coluna(c.x)]-c.x)<l.h*5);
if(cabe&&gap>0&&gap<l.h*3.5&&l.h<=alt*1.12&&(l.cel.length>1||coluna(l.cel[0].x)>0||gap<l.h*1.35)){const nova=gap>=l.h*1.35&&coluna(l.cel[0].x)===0||!tab.r.length;const linha=nova?tab.x.map(()=>''):tab.r[tab.r.length-1];
l.cel.forEach(c=>{const j=coluna(c.x);linha[j]=(linha[j]+' '+c.s).trim()});if(nova)tab.r.push(linha);ant=l;return}tab=null}
if(l.cel.length>1&&prox&&prox.cel.length>1&&l.y>prox.y){tab={t:'tab',s:'',x:l.cel.map(c=>c.x),r:[l.cel.map(c=>c.s)]};out.push(tab);ant=l;return}
const marca=/^[•▪◦‣●■□➢➤✓✔\uf0b7\uf0a7\uf0d8\-–*]\s+/.test(l.s)||/^[•▪◦‣●■□➢➤✓✔\uf0b7\uf0a7\uf0d8]/.test(l.s);
const titulo=l.s.length<110&&!marca&&(l.h>alt*1.12||(l.s===l.s.toUpperCase()&&/[A-ZÀ-Ú]{4}/.test(l.s)&&l.s.length<70));
const s=marca?l.s.replace(/^[^\wÀ-ÿ("“]+/,''):l.s,u=out[out.length-1];
const segue=u&&!marca&&!titulo&&u.t!=='h'&&u.t!=='tab'&&!/^(\d+[.)]|[a-z]\))\s/.test(s)&&ant&&ant.y-l.y>0&&ant.y-l.y<l.h*1.9&&!/[.:!?;]$/.test(u.s);
const virou=u&&!marca&&!titulo&&u.t!=='h'&&u.t!=='tab'&&ant&&ant.y<l.y&&!/[.:!?;]$/.test(u.s)&&/^[a-zà-ÿ]/.test(s);
if(segue||virou)u.s=/[a-zà-ÿ]-$/.test(u.s)&&/^[a-zà-ÿ]/.test(s)?u.s.slice(0,-1)+s:u.s+' '+s;
else if(u&&titulo&&u.t==='h'&&ant&&Math.abs(ant.h-l.h)<1&&ant.y-l.y<l.h*1.6&&ant.y>l.y)u.s+=' '+s;
else if(s)out.push({t:titulo?'h':marca?'li':'p',s});ant=l});
out.forEach(b=>{if(b.t==='tab'){b.s=b.r.map(r=>r.join(' ')).join(' ');delete b.x}});
return out}
/* tela de leitura: um cartão por assunto, termos em destaque e tabela em fichas */
const seta=s=>escH(s.replace(/->/g,'→'));
function blocoRev(b){if(b.t==='tab'){const [cab,...linhas]=b.r;return linhas.map(r=>`<div class="ficha"><b>${seta(r[0]||cab[0])}</b>${r.slice(1).map((v,i)=>v?`<p><small>${seta(cab[i+1]||'')}</small>${seta(v)}</p>`:'').join('')}</div>`).join('')}
const m=b.s.match(/^([^:.;]{2,48}):\s+(.+)$/);if(m)return`<div class="termo"><b>${seta(m[1])}</b><p>${seta(m[2])}</p></div>`;
if(/:$/.test(b.s)&&b.s.length<60)return`<h4>${seta(b.s.slice(0,-1))}</h4>`;
return`<p class="${b.t==='li'?'li':''}">${seta(b.s)}</p>`}
function textoRev(blocos){const sec=[];blocos.forEach(b=>{const u=sec[sec.length-1];if(b.t==='h'){if(u&&!u.c.length)u.sub.push(b.s);else sec.push({tit:b.s,sub:[],c:[]})}else{if(!u)sec.push({tit:'',sub:[],c:[b]});else u.c.push(b)}});
return sec.map((x,i)=>`<section class="bloco c${i%4}">${x.tit?`<h3>${seta(x.tit)}</h3>`:''}${x.sub.map(t=>`<h4>${seta(t)}</h4>`).join('')}${x.c.map(blocoRev).join('')}</section>`).join('')}
/* sincroniza as revisões na conta da pessoa (tabela rumo_revisoes, cada um só enxerga as suas) */
const donoRev=()=>temConta()&&conta()?conta().uid:null;
const minhas=r=>!r.dono||r.dono===donoRev();
let SINCR=null;
function sincRev(){if(!donoRev())return Promise.resolve(false);return SINCR||(SINCR=fazRev().finally(()=>SINCR=null))}
async function fazRev(){const eu=donoRev(),h={Authorization:'Bearer '+await token()};
const remoto=new Map((await pede('/rest/v1/rumo_revisoes?select=uid,apagado&user_id=eq.'+eu,{headers:h})).map(r=>[r.uid,r.apagado]));
const locais=(await opRev('readonly',s=>s.getAll())).filter(r=>!r.dono||r.dono===eu),tenho=new Set();let mudou=false;
for(const r of locais){if(!r.uid)r.uid=crypto.randomUUID();tenho.add(r.uid);
if(!r.apagado&&remoto.get(r.uid)===true){await opRev('readwrite',s=>s.delete(r.id));mudou=true;continue}
if(r.enviado&&remoto.has(r.uid))continue;
await pede('/rest/v1/rumo_revisoes?on_conflict=user_id,uid',{method:'POST',headers:{...h,Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:eu,uid:r.uid,topico:r.t,nome:r.nome.slice(0,300),blocos:r.blocos,apagado:!!r.apagado})});
await opRev('readwrite',s=>s.put({...r,dono:eu,enviado:true}))}
for(const [uid,apagado] of remoto){if(apagado||tenho.has(uid))continue;const [x]=await pede('/rest/v1/rumo_revisoes?select=topico,nome,blocos&user_id=eq.'+eu+'&uid=eq.'+uid,{headers:h});
if(x){await opRev('readwrite',s=>s.add({uid,dono:eu,enviado:true,t:x.topico,nome:x.nome,blocos:x.blocos}));mudou=true}}
return mudou}
const sincRevTela=()=>sincRev().then(m=>{if(m&&!$('#gran').hidden)mostraGran(true)}).catch(()=>{const a=$('#avrev');if(a&&!a.textContent)a.textContent='Ainda não sincronizou. Tento de novo quando houver internet.'});
async function mostraGran(semSinc){const t=pega('ultimo_v1',0),el=$('#gran');
let l=[];try{l=(await opRev('readonly',s=>s.index('t').getAll(t))).filter(r=>minhas(r)&&!r.apagado)}catch(e){el.innerHTML='<p class="mu">Este navegador não deixou guardar arquivos. Abra o app fora da aba anônima.</p>';return}
el.innerHTML=(l.length?`<label class="opt mais">＋ Adicionar outro PDF<input type="file" id="arqrev" accept=".pdf,application/pdf" multiple hidden></label>`:`<label class="solta"><span>📄</span><b>Adicionar PDF de revisão do Gran</b><small>Pode adicionar um por aula. ${donoRev()?'Vai também para os outros aparelhos da sua conta.':'Entre na sua conta para ver nos outros aparelhos.'}</small><input type="file" id="arqrev" accept=".pdf,application/pdf" multiple hidden></label>`)+`<p class="mu" id="avrev"></p>`+
l.map((r,i)=>`<details class="rev" ${i===0?'open':''}><summary>📄 ${escH(r.nome)}</summary>${textoRev(r.blocos)}<button class="opt" data-tira="${r.id}">🗑️ Apagar esta revisão</button></details>`).join('');
$('#arqrev').onchange=async e=>{const av=$('#avrev'),ruins=[];for(const f of e.target.files){av.textContent='Lendo '+f.name+'...';
try{const blocos=await lePdfRev(f);if(blocos.reduce((a,b)=>a+b.s.length,0)<80){ruins.push(f.name+' (é imagem, sem texto)');continue}
await opRev('readwrite',s=>s.add({uid:crypto.randomUUID(),dono:donoRev(),t,nome:f.name.replace(/\.pdf$/i,''),blocos}))}catch(x){ruins.push(f.name)}}
await mostraGran();if(ruins.length)$('#avrev').textContent='Não consegui ler: '+ruins.join(', ')};
el.querySelectorAll('[data-tira]').forEach(b=>b.onclick=async()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Toque de novo para apagar';return}const r=l.find(r=>r.id===+b.dataset.tira);await opRev('readwrite',s=>r.dono?s.put({...r,blocos:[],apagado:true,enviado:false}):s.delete(r.id));mostraGran()});
if(!semSinc)sincRevTela()}
$('#nav').addEventListener('click',e=>{if(e.target.dataset.v==='gran')mostraGran()});
