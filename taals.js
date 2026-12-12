// દરેક માત્રા space થી અલગ. એક માત્રામાં ઘણા બોલ હોય તો "." થી. "-" = વિરામ. "|" = વિભાગ.
// marks: X = સમ, 0 = ખાલી, 2,3.. = તાળી
const TAALS = [
 {name:"તીનતાલ", marks:"X 2 0 3", use:"ખ્યાલ, ગત, કથક. સૌથી વધુ વપરાતો તાલ.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha"},
  {name:"તિલવાડા (વિલંબિત)", bol:"Dha Ti.Ra.Ki.Ta Dhin Dhin | Dha Dha Tin Tin | Ta Ti.Ra.Ki.Ta Dhin Dhin | Dha Dha Dhin Dhin"},
  {name:"અદ્ધા / સિતારખાની", bol:"Dha Dhin -.Ga Dha | Dha Dhin -.Ga Dha | Dha Tin -.Ka Ta | Ta Dhin -.Ga Dha"}]},
 {name:"એકતાલ", marks:"X 0 2 0 3 4", use:"વિલંબિત અને દ્રુત ખ્યાલ.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dhin Dhin | Dha.Ge Ti.Ra.Ki.Ta | Tu Na | Kat Ta | Dha.Ge Ti.Ra.Ki.Ta | Dhi Na"}]},
 {name:"ચૌતાલ", marks:"X 0 2 0 3 4", use:"ધ્રુપદ ગાયકી (પખાવજનો તાલ).", variants:[
  {name:"મૂળ ઠેકો", bol:"Dha Dha | Din Ta | Ki.Ta Dha | Din Ta | Ti.Ta Ka.Ta | Ga.Di Ga.Na"}]},
 {name:"ઝપતાલ", marks:"X 2 0 3", use:"ખ્યાલ, ગત, ભજન.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dhi Na | Dhi Dhi Na | Ti Na | Dhi Dhi Na"}]},
 {name:"સૂલતાલ", marks:"X 0 2 3 0", use:"ધ્રુપદ.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dha Dha | Din Ta | Ki.Ta Dha | Ti.Ta Ka.Ta | Ga.Di Ga.Na"}]},
 {name:"રૂપક", marks:"0 1 2", use:"ખ્યાલ, ગઝલ, ભજન. સમ પર ખાલી હોય છે.", variants:[
  {name:"મૂળ ઠેકો", bol:"Tin Tin Na | Dhi Na | Dhi Na"}]},
 {name:"તીવ્રા", marks:"X 2 3", use:"ધ્રુપદ.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dha Din Ta | Ti.Ta Ka.Ta | Ga.Di Ga.Na"}]},
 {name:"કહરવા", marks:"X 0", use:"ભજન, ગરબા, લોકસંગીત, ફિલ્મી ગીત.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dha Ge Na Ti | Na Ka Dhi Na"},
  {name:"ભજની", bol:"Dhin Na -.Dhin Na | Tin Na -.Dhin Na"},
  {name:"ધુમાળી", bol:"Dhin Dhin Dha Tin | Tak Dhin Dha.Ge Ti.Ra.Ki.Ta"}]},
 {name:"દાદરા", marks:"X 0", use:"ભજન, ઠુમરી, ગઝલ, ગરબા.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dha Dhin Na | Dha Tin Na"},
  {name:"પ્રકાર ૨", bol:"Dha Dhi Na | Na Ti Na"},
  {name:"ખેમટા", bol:"Dha Ti Na | Na Dhi Na"}]},
 {name:"દીપચંદી", marks:"X 2 0 3", use:"હોરી, ઠુમરી. ચાંચર નામે પણ પ્રચલિત.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dha Dhin - | Dha Dha Tin - | Ta Tin - | Dha Dha Dhin -"}]},
 {name:"ઝૂમરા", marks:"X 2 0 3", use:"વિલંબિત ખ્યાલ.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dhin -.Dha Ti.Ra.Ki.Ta | Dhin Dhin Dha.Ge Ti.Ra.Ki.Ta | Tin -.Ta Ti.Ra.Ki.Ta | Dhin Dhin Dha.Ge Ti.Ra.Ki.Ta"}]},
 {name:"આડા ચૌતાલ", marks:"X 2 0 3 0 4 0", use:"ખ્યાલ અને તબલા સોલો.", variants:[
  {name:"મૂળ ઠેકો", bol:"Dhin Ti.Ra.Ki.Ta | Dhi Na | Tu Na | Kat Ta | Ti.Ra.Ki.Ta Dhi | Na Dhi | Dhi Na"}]},
 {name:"ધમાર", marks:"X 2 0 3", use:"ધમાર ગાયકી (હોરી).", variants:[
  {name:"મૂળ ઠેકો", bol:"Ka Dhi Ta Dhi Ta | Dha - | Ga Ti Ta | Ti Ta Ta -"}]}
];

// બોલ: [ગુજરાતી, ડાબો અવાજ, જમણો અવાજ, કેવી રીતે વગાડવો]
const BOLS = {
 Dha:["ધા","ge","na","બંને સાથે: ડાબે 'ગે' અને જમણે 'ના'."],
 Dhin:["ધીં","ge","tin","બંને સાથે: ડાબે 'ગે' અને જમણે 'તીં'."],
 Dhi:["ધી","ge","tin","ધીં જેવો, થોડો ટૂંકો બોલ."],
 Na:["ના",null,"na","જમણે: અનામિકા સ્યાહી પર હળવી ટેકવી, તર્જની કિનાર પર મારો."],
 Ta:["તા",null,"ta","જમણે: તર્જનીથી કિનાર પર ખુલ્લો પ્રહાર."],
 Tin:["તીં",null,"tin","જમણે: તર્જનીથી મેદાન/સ્યાહીની ધાર પર, ગુંજતો અવાજ."],
 Tu:["તૂ",null,"tu","જમણે: તર્જનીથી સ્યાહી પર ખુલ્લો પ્રહાર."],
 Din:["દીં",null,"din","જમણે: બધી આંગળીઓથી સ્યાહી પર ખુલ્લી થાપ."],
 Ti:["તિ",null,"ti","જમણે: વચલી આંગળીઓથી સ્યાહી પર બંધ પ્રહાર."],
 Te:["ટે",null,"ti","'તિ' જેવો બંધ બોલ."],
 Ra:["ર",null,"ra","જમણે: તર્જનીથી સ્યાહી પર બંધ પ્રહાર."],
 Ge:["ગે","ge",null,"ડાબે: કાંડું ટેકવી આંગળીઓથી ખુલ્લો, ગુંજતો પ્રહાર."],
 Ga:["ગ","ge",null,"'ગે' જેવો."],
 Ke:["કે","ke",null,"ડાબે: આખી હથેળી/આંગળીઓથી બંધ થાપ."],
 Ka:["ક","ke",null,"'કે' જેવો બંધ બોલ."],
 Ki:["કિ","ke",null,"ડાબે બંધ બોલ, 'તિરકિટ' માં વપરાય."],
 Kat:["કત્","ke",null,"ડાબે ભારપૂર્વક બંધ થાપ."],
 Tak:["ત્રક",null,"ti","ઝડપી બંધ બોલ."],
 Di:["ડિ","ke",null,"'ગદિ' માં ટૂંકો બંધ બોલ."]
};
