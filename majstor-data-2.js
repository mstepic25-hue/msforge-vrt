/* MS Forge Dom – modul Majstor: vodiči 11–20 (v0.2, 30. 11. 2026.) i podaci za Moja kuća.
   Izvor: "opća praksa [POTVRDITI]" = čeka Mladenovu potvrdu. Cijene okvirne (HR trgovine, 2026.). */
'use strict';
M_GUIDES.push(
{id:'g03',br:3,naslov:{hr:'Čišćenje i zamjena perlatora',en:''},kategorija:'voda',rizik:'zeleno',vrijemeMin:15,trosakEUR:{od:0,do:8},
 kljucne:['perlator','mlaz','slavina prska','slab mlaz','kamenac','mrežica','sitio'],
 alat:['Ključ za perlator ili kliješta','Krpa ili ljepljiva traka (zaštita kroma)','Ocat'],
 materijal:[{naziv:'Perlator M22 (unutarnji) ili M24 (vanjski navoj)',pakiranje:'1 kom',cijenaOkvirna:'3–8 €'}],
 upozorenja:[],slika:'',
 koraci:[
  {tekst:'Začepi odvod da ti sitni dijelovi ne upadnu.'},
  {tekst:'Odvij perlator rukom suprotno od kazaljke na satu. Ako ne ide, omotaj ga krpom i odvij kliještima ili ključem.',savjet:'Skriveni perlator (bez vanjskih rubova) odvija se plastičnim ključićem koji dolazi uz slavinu ili se kupi za 1–2 €.'},
  {tekst:'Izvadi mrežicu i gumicu. Zapamti redoslijed.'},
  {tekst:'Potopi dijelove u ocat 30–60 min, zatim ih isperi i očetkaj starom četkicom za zube.'},
  {tekst:'Ako je mrežica napukla ili plastika krhka – kupi novi perlator iste veličine (ponesi stari u trgovinu).'},
  {tekst:'Vrati gumicu i perlator, zategni rukom. Pusti vodu i provjeri curi li sa strane.'}],
 ceste_greske:['Prejako stezanje kliještima – izgreban krom ili prsnuta plastika.','Izgubljena gumica – perlator onda curi sa strane.'],
 nije_uspjelo:[{simptom:'Mlaz i dalje slab',uzrok:'Kamenac u kartuši ili začepljen kutni ventil',vodic:'g02'},{simptom:'Curi uz navoj',uzrok:'Nedostaje ili je oštećena gumica',vodic:''}],
 zovi_majstora_kad:['Navoj na slavini je oštećen.'],
 tip_objekta_napomene:{},izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g05',br:5,naslov:{hr:'Vodokotlić stalno curi',en:''},kategorija:'voda',rizik:'zeleno',vrijemeMin:40,trosakEUR:{od:5,do:35},
 kljucne:['vodokotlić','kotlić','wc','školjka curi','stalno teče','plovak','ispust','brtva kotlića','zahod'],
 alat:['Odvijač','Krpa i spužva','Kanta'],
 materijal:[{naziv:'Brtva ispusnog ventila',pakiranje:'1 kom',cijenaOkvirna:'3–8 €'},{naziv:'Punjenje (plovni ventil) univerzalno',pakiranje:'1 kom',cijenaOkvirna:'8–20 €'},{naziv:'Ispusni ventil komplet',pakiranje:'1 kom',cijenaOkvirna:'12–35 €'}],
 upozorenja:['Ugradbeni (podžbukni) kotlić otvara se kroz otvor iza tipke – zapamti kako su poluge spojene prije vađenja.'],slika:'',
 koraci:[
  {tekst:'Skini poklopac kotlića (kod ugradbenog skini tipku i okvir).'},
  {tekst:'Pogledaj gdje voda odlazi: ako se razina digne do preljevne cijevi i preljeva se – kriv je plovak/punjenje. Ako je razina ispod preljeva, a voda svejedno curi u školjku – kriva je brtva ispusta.',savjet:'Kapni malo boje za hranu u kotlić; ako se za 15 min pojavi u školjci, curi ispust.'},
  {tekst:'Punjenje: spusti visinu plovka (vijak ili klizač na šipci) da voda staje 2–3 cm ispod vrha preljeva. Ako i dalje puni, zamijeni punjenje.'},
  {tekst:'Ispust: zatvori ventil za kotlić (kutni ventil uz zid), ispusti vodu i pokupi ostatak spužvom.'},
  {tekst:'Izvadi ispusni ventil (obično zakret za četvrtinu kruga), očisti sjedište od kamenca i zamijeni brtvu na dnu.'},
  {tekst:'Vrati ventil, otvori vodu, pričekaj da se napuni i provjeri bojom ponovno.'}],
 ceste_greske:['Kupljena brtva krive veličine – izvadi staru i ponesi je.','Zaboravljen kutni ventil – voda dolazi dok radiš.'],
 nije_uspjelo:[{simptom:'Curi i s novom brtvom',uzrok:'Kamenac ili ogrebotina na sjedištu u kotliću',vodic:''},{simptom:'Kotlić se ne puni',uzrok:'Začepljeno sitašce u punjenju ili zatvoren kutni ventil',vodic:''}],
 zovi_majstora_kad:['Kotlić je napukao.','Curi spoj kotlića i školjke ili ugradbeni kotlić iza zida.'],
 tip_objekta_napomene:{},izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g07',br:7,naslov:{hr:'Zamjena tuš crijeva i ručice',en:''},kategorija:'voda',rizik:'zeleno',vrijemeMin:15,trosakEUR:{od:8,do:40},
 kljucne:['tuš','crijevo','šlauf','ručica tuša','tuš glava','curi tuš'],
 alat:['Ruke (eventualno podesivi ključ preko krpe)'],
 materijal:[{naziv:'Tuš crijevo 150 ili 175 cm, navoj 1/2"',pakiranje:'1 kom',cijenaOkvirna:'6–20 €'},{naziv:'Ručica tuša',pakiranje:'1 kom',cijenaOkvirna:'5–25 €'},{naziv:'Gumene brtve 1/2"',pakiranje:'set',cijenaOkvirna:'1–3 €'}],
 upozorenja:[],slika:'',
 koraci:[
  {tekst:'Zatvori slavinu. Odvij crijevo s miješalice i s ručice rukom.'},
  {tekst:'Izvadi stare brtvice iz matica.'},
  {tekst:'Na novo crijevo stavi nove brtvice. Stožasti kraj (kraći, uži) ide na ručicu, ravni na miješalicu.',savjet:'Ako crijevo ima zaštitu od uvijanja (okretni kraj), taj kraj ide na ručicu.'},
  {tekst:'Zategni rukom – dovoljno je. Ključem najviše četvrtinu kruga i preko krpe.'},
  {tekst:'Pusti vodu i provjeri oba spoja.'}],
 ceste_greske:['Zaboravljena brtvica – curi na spoju.','Teflon na navoju crijeva – nije potreban, brtvi gumica.'],
 nije_uspjelo:[{simptom:'Curi na miješalici',uzrok:'Brtvica nije ravno sjela',vodic:''},{simptom:'Slab mlaz',uzrok:'Kamenac u ručici – potopi je u ocat',vodic:'g03'}],
 zovi_majstora_kad:['Curi iz same miješalice ili iza nje u zidu.'],
 tip_objekta_napomene:{},izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g09',br:9,naslov:{hr:'Zamjena prekidača',en:''},kategorija:'struja',rizik:'narancasto',vrijemeMin:30,trosakEUR:{od:4,do:20},
 kljucne:['prekidač','šalter','svjetlo ne radi','sklopka','izmjenični prekidač','križni'],
 alat:['Ispitivač napona (beskontaktni + dvopolni)','Izolirani odvijači','Svjetiljka','Mobitel za fotografiju spojeva'],
 materijal:[{naziv:'Prekidač (obični, izmjenični ili križni – isti kao stari)',pakiranje:'1 kom',cijenaOkvirna:'4–20 €'}],
 upozorenja:['Rad na električnoj instalaciji je opasan po život. Isključi osigurač za taj krug i ispitivačem provjeri da nema napona na SVIM žicama.','Ako nisi siguran ili zatečeš aluminijske, spaljene ili izmrvljene žice – stani i zovi električara.','U nekim kućama osigurač nije jasno označen – isključi glavnu sklopku.'],
 slika:'',
 koraci:[
  {tekst:'Isključi osigurač za rasvjetu te prostorije (ili glavnu sklopku). Upali prekidač – svjetlo ne smije raditi.'},
  {tekst:'Skini okvir i mehanizam prekidača (vijci ili kandže). Ne diraj žice.'},
  {tekst:'Ispitivačem napona provjeri SVE žice. Tek kad nigdje nema napona, nastavi.'},
  {tekst:'Fotografiraj spojeve: koja žica ide u koji priključak (L, 1, 2 ili strelice).',savjet:'Izmjenični prekidač ima 3 priključka – "zajednički" (često označen L ili drugom bojom vijka) mora ostati na istoj žici.'},
  {tekst:'Otpusti žice, spoji ih na novi prekidač istim rasporedom. Gola žica ulazi do kraja, bez golog dijela izvan priključka.'},
  {tekst:'Lagano povuci svaku žicu – ne smije izaći. Vrati mehanizam u kutiju, okvir i poklopac.'},
  {tekst:'Uključi osigurač i provjeri svjetlo. Kod izmjeničnog provjeri s oba mjesta.'}],
 ceste_greske:['Provjera napona samo na jednoj žici.','Zamijenjen zajednički priključak kod izmjeničnog prekidača – svjetlo radi samo u nekim položajima.','Kupljen obični umjesto izmjeničnog.'],
 nije_uspjelo:[{simptom:'Svjetlo ne radi',uzrok:'Žarulja, loš spoj ili zamijenjene žice',vodic:''},{simptom:'Izbacuje osigurač',uzrok:'Kratki spoj – žica dodiruje kutiju ili drugu žicu',vodic:''}],
 zovi_majstora_kad:['Žice su aluminijske, krhke ili spaljene.','Kutija je oštećena ili se mehanizam ne može učvrstiti.','Nakon zamjene izbacuje osigurač ili FID sklopka.'],
 tip_objekta_napomene:{stara:'U starim instalacijama često nema zaštitnog vodiča i boje žica ne odgovaraju današnjim – ne oslanjaj se na boju.'},
 izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g15',br:15,naslov:{hr:'Vrata zapinju – podešavanje šarki',en:''},kategorija:'vrata',rizik:'zeleno',vrijemeMin:30,trosakEUR:{od:0,do:10},
 kljucne:['vrata','zapinju','struže','šarke','baglame','ne zatvaraju','štok','vrata se spustila'],
 alat:['Imbus ključevi (4 i 5 mm)','Odvijač','Olovka','Ulje za šarke'],
 materijal:[{naziv:'Distančni prsten za šarku',pakiranje:'set',cijenaOkvirna:'1–4 €'}],
 upozorenja:[],slika:'',
 koraci:[
  {tekst:'Zatvaraj vrata polako i olovkom označi gdje struže (gore, dolje ili sa strane brave).'},
  {tekst:'Učvrsti vijke šarki na krilu i na štoku – labav vijak najčešći je uzrok spuštanja vrata.',savjet:'Ako se vijak vrti u prazno, izvadi ga, utisni drvene čačkalice s ljepilom u rupu i ponovno uvij.'},
  {tekst:'Šarke s podešavanjem (unutarnja sobna vrata): imbusom na šarki krilo se pomiče gore-dolje i lijevo-desno; okreći po četvrt kruga pa probaj.'},
  {tekst:'Klasične šarke (baglame): ako struže dolje, na donji dio šarke stavi distančni prsten (vrata se dignu 2–3 mm).'},
  {tekst:'Ulazna i PVC vrata: podešavaju se slično prozoru – imbus na šarkama; probaj u malim koracima.'},
  {tekst:'Na kraju nauljaj šarke i probaj zatvaranje i zaključavanje.'}],
 ceste_greske:['Brušenje krila prije nego se provjere šarke.','Previše okretaja odjednom – vrata počnu stružati na drugoj strani.'],
 nije_uspjelo:[{simptom:'Drvena vrata zapinju samo zimi ili ljeti',uzrok:'Drvo bubri od vlage – blago obrusi rub i zaštiti ga lakom',vodic:''},{simptom:'Jezičak ne ulazi u prihvatnik',uzrok:'Prihvatnik pomakni ili turpijom proširi otvor',vodic:''}],
 zovi_majstora_kad:['Štok se pomaknuo ili je zid napukao uz vrata.','Protupožarna ili sigurnosna vrata.'],
 tip_objekta_napomene:{stara:'U starim kućama vrata zapinju i zbog slijeganja – pogledaj ima li pukotina iznad štoka.'},
 izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g16',br:16,naslov:{hr:'Zamjena kvake i cilindra',en:''},kategorija:'vrata',rizik:'zuto',vrijemeMin:30,trosakEUR:{od:10,do:80},
 kljucne:['kvaka','cilindar','brava','ključ','uložak','kvaka visi','ključ zapinje','cilindar brave'],
 alat:['Odvijač (križni i ravni)','Imbus ključ (mali)','Metar ili pomično mjerilo'],
 materijal:[{naziv:'Kvaka s rozetom ili pločom',pakiranje:'komplet',cijenaOkvirna:'10–40 €'},{naziv:'Cilindar (mjere A/B u mm, npr. 30/30)',pakiranje:'1 kom + ključevi',cijenaOkvirna:'12–60 €'}],
 upozorenja:['Cilindar mijenjaj s otvorenim vratima – da ne ostaneš zaključan vani.'],slika:'',
 koraci:[
  {tekst:'Kvaka: odvij mali vijak (imbus) na vratu kvake s obje strane i izvuci kvake.'},
  {tekst:'Odvij vijke rozete ili ploče i skini ih. Izmjeri razmak između rupe za kvaku i rupe za ključ (npr. 72 ili 90 mm) – nova ploča mora imati isti.'},
  {tekst:'Postavi novu kvaku istim redom, zategni vijke i provjeri vraća li se kvaka sama.'},
  {tekst:'Cilindar: na čelu vrata (bočno) odvij dugi vijak u visini cilindra.'},
  {tekst:'Gurni ključ u cilindar i okreni ga za oko 15° (da zub cilindra stane u ravninu) pa izvuci cilindar zajedno s ključem.',savjet:'Izmjeri cilindar od sredine vijka do svakog kraja (A i B). Novi neka ne viri više od 2–3 mm izvan okova.'},
  {tekst:'Ubaci novi cilindar s ključem u istom položaju, uvij vijak i probaj zaključavanje s obje strane.'}],
 ceste_greske:['Kupljen cilindar krive dužine – viri van i lakše se razbije.','Zatvorena vrata dok se mijenja cilindar.'],
 nije_uspjelo:[{simptom:'Cilindar ne izlazi',uzrok:'Zub nije u ravnini – okreni ključ malo lijevo-desno',vodic:''},{simptom:'Kvaka visi',uzrok:'Oslabila opruga u bravi ili rozeti',vodic:''}],
 zovi_majstora_kad:['Zaključan si vani ili je ključ puknuo u cilindru.','Sigurnosna vrata s višestrukim zaključavanjem.'],
 tip_objekta_napomene:{},izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g24',br:24,naslov:{hr:'Obnova fuga',en:''},kategorija:'podovi',rizik:'zeleno',vrijemeMin:180,trosakEUR:{od:10,do:40},
 kljucne:['fuga','fuge','spojnica','pločice','crne fuge','plijesan fuge','fugiranje'],
 alat:['Alat za struganje fuga (ručni ili nastavak za multi-alat)','Gumena gladilica','Spužva i kanta','Usisavač'],
 materijal:[{naziv:'Fugirna masa (cementna, za vlažne prostore)',pakiranje:'2 ili 5 kg',cijenaOkvirna:'6–20 €'},{naziv:'Impregnacija za fuge',pakiranje:'250–500 ml',cijenaOkvirna:'6–15 €'}],
 upozorenja:['Kod struganja nosi zaštitne naočale.'],slika:'',
 koraci:[
  {tekst:'Izračunaj potrebnu fugu u kalkulatoru "Fuga". Kupi istu ili sličnu boju.'},
  {tekst:'Ostruži staru fugu do dubine 2–3 mm (barem pola debljine). Pazi na rubove pločica.'},
  {tekst:'Usisaj prašinu i obriši fuge vlažnom spužvom.'},
  {tekst:'Zamiješaj fugu prema uputi na vreći (male količine – ima vremena 20–30 min).'},
  {tekst:'Gumenom gladilicom utiskuj masu dijagonalno preko fuga.'},
  {tekst:'Nakon 10–20 min (kad se primi) obriši višak lagano vlažnom, dobro iscijeđenom spužvom, dijagonalno.'},
  {tekst:'Sljedeći dan obriši suhom krpom sivi film. Nakon nekoliko dana premaži impregnacijom.'}],
 ceste_greske:['Premokra spužva – ispire fugu i ostaju udubine.','Fuga u kutu kade i uz zid – tamo ide silikon, ne fuga.'],
 nije_uspjelo:[{simptom:'Fuga puca ili ispada',uzrok:'Preplitko ostrugano ili prebrzo sušenje',vodic:''},{simptom:'Plijesan se vraća',uzrok:'Loše provjetravanje',vodic:''}],
 zovi_majstora_kad:['Pločice su šuplje (zvuk kad kucneš) ili pucaju.','Voda prolazi ispod pločica (mrlje na stropu ispod).'],
 tip_objekta_napomene:{},izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g27',br:27,naslov:{hr:'Termostatski ventil zapeo',en:''},kategorija:'grijanje',rizik:'zeleno',vrijemeMin:15,trosakEUR:{od:0,do:30},
 kljucne:['termostatski ventil','termoglava','radijator hladan','radijator ne grije','ventil zapeo','igla ventila'],
 alat:['Kliješta','Mali čekić ili drška odvijača'],
 materijal:[{naziv:'Termostatska glava (isti priključak, npr. M30×1,5)',pakiranje:'1 kom',cijenaOkvirna:'10–30 €'}],
 upozorenja:[],slika:'',
 koraci:[
  {tekst:'Okreni termoglavu na najveći broj (5). Odvij je s ventila – obično prsten ili matica rukom.'},
  {tekst:'Ispod je igla (metalni klinčić). Pritisni je prstom: mora ići unutra i sama izaći.'},
  {tekst:'Ako je zapela: lagano je pomiči kliještima gore-dolje (bez savijanja) ili lagano kucni po njoj nekoliko puta.',savjet:'Ne izvlači iglu na silu – ne smije se izvući iz ventila.'},
  {tekst:'Kad se igla slobodno kreće, vrati glavu i podesi broj (3 ≈ 20 °C).'},
  {tekst:'Ako radijator i dalje ne grije, ispuši ga (vodič Ispuhivanje radijatora).'}],
 ceste_greske:['Kliještima savijena igla.','Glava se ne vrati do kraja pa ventil ostane stalno otvoren.'],
 nije_uspjelo:[{simptom:'Grije samo dolje ili sredina hladna',uzrok:'Zrak ili mulj u radijatoru',vodic:'g26'},{simptom:'Igla curi',uzrok:'Brtva ventila – treba zamjena ventila',vodic:''}],
 zovi_majstora_kad:['Ventil curi.','Svi radijatori su hladni – kvar na kotlu ili pumpi.'],
 tip_objekta_napomene:{zgrada:'Na centralnom grijanju u zgradi ne ispuštaj vodu iz sustava bez dogovora s upraviteljem.'},
 izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g28',br:28,naslov:{hr:'Priprema kuće za zimu',en:''},kategorija:'grijanje',rizik:'zeleno',vrijemeMin:120,trosakEUR:{od:0,do:40},
 kljucne:['zima','mraz','vanjska slavina','smrzavanje','cijevi','propuh','priprema za zimu','zimovanje'],
 alat:['Kanta','Ključ za ventil','Svjetiljka'],
 materijal:[{naziv:'Izolacija za cijevi (pjenasta)',pakiranje:'2 m',cijenaOkvirna:'1–3 €'},{naziv:'Samoljepljiva brtva za prozore i vrata',pakiranje:'6 m',cijenaOkvirna:'3–10 €'}],
 upozorenja:[],slika:'',
 koraci:[
  {tekst:'Vanjske slavine: zatvori unutarnji zaporni ventil za vanjsku slavinu, otvori vanjsku slavinu i ostavi je otvorenu da voda iscuri.',savjet:'Ako postoji ispusni čepić na zapornom ventilu, otvori ga da isteče ostatak.'},
  {tekst:'Vrtna crijeva isprazni i spremi u zatvoreni prostor.'},
  {tekst:'Cijevi u negrijanim prostorima (garaža, podrum, tavan) obloži izolacijom.'},
  {tekst:'Vodomjerno okno: provjeri je li poklopac zatvoren i izoliran (stiropor ploča ispod poklopca).'},
  {tekst:'Prozore prebaci u zimski položaj (vodič Podešavanje prozora) i zamijeni oštećene brtve.'},
  {tekst:'Očisti oluke od lišća (vodič Čišćenje oluka).'},
  {tekst:'Ispuši radijatore i provjeri tlak sustava (vodič Ispuhivanje radijatora).'},
  {tekst:'Testiraj detektore dima i CO.'}],
 ceste_greske:['Zatvorena vanjska slavina, ali voda ostala u cijevi – smrzne se i pukne.','Na duže odsustvo grijanje potpuno ugašeno.'],
 nije_uspjelo:[{simptom:'Cijev se smrznula',uzrok:'Zagrijavaj polako (fen, topla krpa), nikad otvorenim plamenom; ako je pukla, zatvori glavni ventil',vodic:'g01'}],
 zovi_majstora_kad:['Pukla cijev u zidu ili podu.','Servis plinskog bojlera ili peći – samo ovlašteni serviser.'],
 tip_objekta_napomene:{kamena:'Stare kamene kuće grij ravnomjerno i provjetravaj kratko i često – zidovi dugo drže vlagu.'},
 izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'},

{id:'g29',br:29,naslov:{hr:'Čišćenje oluka',en:''},kategorija:'grijanje',rizik:'narancasto',vrijemeMin:90,trosakEUR:{od:0,do:30},
 kljucne:['oluk','oluci','žlijeb','lišće','olučna vertikala','voda se prelijeva','krov','rešetka oluka'],
 alat:['Stabilne ljestve (s osiguračem od klizanja)','Rukavice','Mala lopatica ili plastična kuka','Kanta s kukom','Crijevo'],
 materijal:[{naziv:'Mrežica ili košarica protiv lišća',pakiranje:'2–4 m',cijenaOkvirna:'5–25 €'}],
 upozorenja:['Rad na visini: pad s ljestava je čest uzrok ozbiljnih ozljeda.','Radi samo po suhom i bez vjetra, s drugom osobom koja drži ljestve.','Ljestve postavi pod kutom oko 75° (1 m od zida na svaka 4 m visine), na čvrstu podlogu; nikad se ne naginji izvan ljestava.','Ne hodaj po krovu. Ako oluk nije dostupan s ljestava – zovi krovopokrivača ili dimnjačara s opremom.','Pazi na električne vodove uz krov.'],
 slika:'',
 koraci:[
  {tekst:'Postavi ljestve uz oluk na početku, s osobom koja ih drži.'},
  {tekst:'Rukavicama i lopaticom vadi lišće i mulj u kantu; pomakni ljestve umjesto naginjanja.'},
  {tekst:'Izvadi rešetku/košaricu na otvoru vertikale i očisti je.'},
  {tekst:'Crijevom pusti vodu od najudaljenijeg kraja prema vertikali – voda mora oticati bez zadržavanja.'},
  {tekst:'Ako je vertikala začepljena, odspoji donji dio (revizijski otvor) i izbaci čep odozdo.'},
  {tekst:'Stavi mrežicu ili košaricu protiv lišća. Provjeri izlijeva li vertikala vodu daleko od temelja.'}],
 ceste_greske:['Naginjanje s ljestava umjesto premještanja.','Čišćenje po vlažnom – skliske prečke i lišće.'],
 nije_uspjelo:[{simptom:'Voda stoji u oluku',uzrok:'Oluk je izgubio pad ili su popustile kuke',vodic:''},{simptom:'Curi na spoju',uzrok:'Brtva ili spoj oluka',vodic:''}],
 zovi_majstora_kad:['Kuća je viša od prizemlja s potkrovljem ili je oluk iznad strmog terena.','Oluk visi ili su kuke popustile.'],
 tip_objekta_napomene:{},izvor:'opća praksa [POTVRDITI]',datumProvjere:'2026-11-30'}
);

/* Ukloni gotove iz "uskoro" */
(()=>{const done=new Set(M_GUIDES.map(g=>g.naslov.hr.toLowerCase().split(' – ')[0]));
  const map={voda:['Čišćenje i zamjena perlatora','Vodokotlić stalno curi','Zamjena tuš crijeva i ručice'],struja:['Zamjena prekidača'],vrata:['Vrata zapinju – podešavanje šarki','Zamjena kvake i cilindra'],podovi:['Obnova fuga'],grijanje:['Termostatski ventil zapeo','Priprema kuće za zimu','Čišćenje oluka']};
  Object.entries(map).forEach(([c,arr])=>{M_PLANNED[c]=(M_PLANNED[c]||[]).filter(t=>!arr.includes(t));});})();

/* Rječnik – dopuna */
M_DICT.push(['šlauf','crijevo (tuš ili vrtno)','g07'],['baglame','šarke vrata','g15'],['ćilindar','cilindar brave','g16'],['kvaka','kvaka (ručka vrata)','g16'],
 ['žlijeb','oluk','g29'],['termoglava','termostatska glava radijatora','g27'],['kotlić','vodokotlić','g05'],['šifon','sifon','g04']);
/* stari unos šlauf bez vodiča – makni duplikat */
(()=>{const i=M_DICT.findIndex(d=>d[0]==='šlauf'&&!d[2]);if(i>=0)M_DICT.splice(i,1);})();

/* ---------- MOJA KUĆA ---------- */
const M_HOUSE={
 tip:{'':'Nije odabrano',kamena:'Stara kamena kuća',austro:'Austrougarska gradska zgrada',zgrada6080:'Zgrada 1960.–1980.',kontinent:'Obiteljska kuća 1970.–2000.',novogradnja:'Novogradnja',montazna:'Montažna ili drvena kuća'},
 grijanje:{'':'Nije odabrano',plin:'Plinski bojler (etažno)',centralno:'Centralno (zgrada / toplana)',drva:'Drva ili pelet (kotao)',dizalica:'Dizalica topline',struja:'Struja (radijatori, klima)',pec:'Peć na drva'},
 zidovi:{'':'Nije odabrano',kamen:'Kamen',cigla:'Puna cigla',blok:'Blok opeka',beton:'Beton',porobeton:'Porobeton (siporeks, ytong)',gips:'Gips-karton',drvo:'Drvo'}
};
const M_DOCFOLDERS=[
 {id:'jamstva',n:'Jamstva i upute',ic:'📄'},{id:'nacrti',n:'Nacrti',ic:'📐'},{id:'foto',n:'Fotografije',ic:'📷'},
 {id:'vlasnistvo',n:'Vlasništvo',ic:'🏠'},{id:'odrzavanje',n:'Održavanje i popravci',ic:'🔧'},{id:'racuni',n:'Računi',ic:'🧾'}];
/* Podsjetnici: mjesec (1–12) ili interval u mjesecima. vodic = id vodiča. pro = radi ovlašteni serviser */
const M_REMINDERS=[
 {id:'r-radijatori',n:'Ispuhivanje radijatora',mj:[10],vodic:'g26'},
 {id:'r-oluci',n:'Čišćenje oluka',mj:[4,11],vodic:'g29'},
 {id:'r-zima',n:'Priprema kuće za zimu (vanjske slavine)',mj:[11],vodic:'g28'},
 {id:'r-detektori',n:'Test detektora dima i CO',interval:1,vodic:'g30'},
 {id:'r-ventil',n:'Zatvori i otvori glavni ventil vode (da ne zapeče)',interval:12,vodic:'g01'},
 {id:'r-prozori',n:'Prozori: zimski / ljetni položaj',mj:[4,10],vodic:'g13'},
 {id:'r-perlatori',n:'Perlatori – kamenac',interval:6,vodic:'g03'},
 {id:'r-silikon',n:'Pregled silikona u kupaonici',interval:12,vodic:'g06'},
 {id:'r-bojler',n:'Servis plinskog bojlera / kotla (ovlašteni serviser)',interval:12,vodic:'',pro:true},
 {id:'r-dimnjak',n:'Dimnjačar (čišćenje i pregled)',interval:12,vodic:'',pro:true}];

/* Tekstovi za Moja kuća (HR; EN kasnije) */
Object.assign(M_TXT.hr,{
  myHouse:'Moja kuća',houseSet:'Upiši podatke o kući',docsShort:'dokumenata',saveWork:'Gotovo – upiši u obavljene radove',
  dueNow:'Na redu',doneToday:'Napravljeno',docs:'Dokumenti',works:'Obavljeni radovi',rems:'Podsjetnici',remsSub:'sezonski poslovi',
  aboutHouse:'Podaci o kući',aboutHouseSub:'Prema ovome se prilagođavaju savjeti u vodičima (tiple, vlaga, azbest, grijanje).',
  backup:'Sigurnosna kopija',backupSub:'Sve je spremljeno samo na ovom uređaju. Spremi kopiju (datoteka .json) prije promjene mobitela ili brisanja podataka preglednika.',
  exp:'Spremi kopiju',imp:'Učitaj kopiju',localOnly:'Podaci i dokumenti ostaju samo na ovom uređaju – nigdje se ne šalju.',
  docsSub:'Jamstva, upute, nacrti, računi i fotografije na jednom mjestu. Slikaj dokument ili dodaj PDF.',addDoc:'Dodaj dokument',
  takePhoto:'Slikaj',pickFile:'Datoteka ili PDF',save:'Spremi',emptyFolder:'Mapa je prazna.',addWork:'Dodaj rad',
  noWorks:'Još nema upisanih radova. Na kraju svakog vodiča je gumb „Gotovo – upiši u obavljene radove”.',
  worksSub:'Popis pomaže kod prodaje kuće, jamstava i kad se pitaš „kad sam ono zadnji put…”.',
  remsInfo:'Podsjetnici se pokažu u aplikaciji kad dođe vrijeme (bez obavijesti na mobitelu). Kad posao napraviš, dodirni „Napravljeno” – upiše se u obavljene radove.'
});
