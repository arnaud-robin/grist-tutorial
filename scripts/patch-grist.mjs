// Small changes to grist-static's code, so that Grist's real access rules
// page works in the course (chapter 5.2, TP 5), and its custom widgets
// gallery is the French State's (chapter 5.4). They target the
// pinned grist-static version: if its code changes, the build stops here
// rather than shipping a page that silently breaks.
//
// 1. The in-browser session gets a user. Without an id, the rules page
//    refuses to open ("Cannot determine user"); without the full user,
//    the rules see no e-mail (user.Email is empty).
// 2. Saving rules makes Grist reopen the document. grist-static reopened it
//    from its starting content, losing the rules and every change: it now
//    reopens the document as it is.
// 3. The in-browser user is Claire Dumont, the club's president and the
//    document's owner in the course, not "Anonymous": the rules apply to
//    her as in a real Grist (an anonymous user is not a member, and the
//    rules hid columns from the learner herself).
const PATCHES = [
  {
    nom: 'utilisateur de la session',
    avant: 'return{client:e,getLogMeta:()=>({thing:1}),mode:"system",',
    apres: 'return{client:e,userId:1,fullUser:{id:1,email:"claire.dumont@exemple.fr",name:"Claire Dumont",ref:"3VEnpHipNXQZWQyCz5vLxH"},getLogMeta:()=>({thing:1}),mode:"system",',
  },
  {
    nom: 'réouverture du document',
    avant: 'async openDoc(e){var t,n;(0,A.uP)("open","enter",e);',
    apres: 'async openDoc(e){var t,n;(0,A.uP)("open","enter",e);'
      + 'if(ue){try{const sd=(0,c.eA)();sd&&(i.Z.seedFile=sd,delete i.Z.initialContent,delete i.Z.initialData)}'
      + 'catch(err){console.error("[formation] réouverture",err)}}',
  },
  {
    nom: 'utilisateur du navigateur',
    avant: 'const b={id:1,email:"anon@getgrist.com",name:"Anonymous",picture:null,ref:"3VEnpHipNXQZWQyCz5vLxH",anonymous:!0}',
    // Her language is French: custom widgets get it (chapter 5.4).
    apres: 'const b={id:1,email:"claire.dumont@exemple.fr",name:"Claire Dumont",picture:null,ref:"3VEnpHipNXQZWQyCz5vLxH",locale:"fr"}',
  },
  // « Voir en tant que », for real: Grist's own rules engine shows the
  // document as a person of the club. The course sets
  // window.__fgPersonnes (the club: {id, email, name, access}) and
  // window.__fgVoirComme (the e-mail viewed as, or nothing), then reopens
  // the document through the bridge's force-reload.
  {
    nom: 'voir en tant que : session',
    avant: 'mode:"system",linkParameters:{},authorizer:{assertAccess:()=>!0,getUserId:()=>1,getUser:()=>b,getLinkParameters:()=>({}),',
    // A "system" session reads everything: rows would not be filtered.
    apres: 'get mode(){return self.__fgVoirComme?"default":"system"},get linkParameters(){return self.__fgVoirComme?{aclAsUser:self.__fgVoirComme}:{}},'
      + 'authorizer:{assertAccess:()=>!0,getUserId:()=>1,getUser:()=>b,getLinkParameters:()=>(self.__fgVoirComme?{aclAsUser:self.__fgVoirComme}:{}),',
  },
  {
    nom: 'voir en tant que : personnes du menu',
    avant: 'const t={users:[],attributeTableUsers:[],exampleUsers:[]},n=new Set,',
    apres: 'const t={users:(self.__fgPersonnes||[]).map(e=>Object.assign({},e)),attributeTableUsers:[],exampleUsers:[]},n=new Set(t.users.map(e=>e.email.toLowerCase())),',
  },
  {
    nom: 'voir en tant que : personnes reconnues',
    avant: '(await this.collectViewAsUsersFromUserAttributeTables()).concat(this.getExampleViewAsUsers())',
    apres: '(self.__fgPersonnes||[]).concat(await this.collectViewAsUsersFromUserAttributeTables(),this.getExampleViewAsUsers())',
  },
  {
    nom: 'voir en tant que : pas d\'exemples en anglais',
    avant: 'getExampleViewAsUsers(){return[',
    apres: 'getExampleViewAsUsers(){return self.__fgPersonnes?[]:[',
  },
  {
    // The banner lists the people while viewing as one of them, who may not list them.
    nom: 'voir en tant que : liste depuis le bandeau',
    avant: 'if(!await this._granularAccess.hasAccessRulesPermission(e))throw new Error("Cannot list ACL users")',
    apres: 'if(!self.__fgVoirComme&&!await this._granularAccess.hasAccessRulesPermission(e))throw new Error("Cannot list ACL users")',
  },
  {
    nom: 'voir en tant que : rouvrir le document',
    avant: 'window.__staticTestBridge={applyUserActions:',
    apres: 'window.__staticTestBridge={run:n=>t.run(n),applyUserActions:',
  },
  // 4. The custom widgets gallery is the French State's instance's, in
  //    French (chapter 5.4), from a copy kept with the site
  //    (src/grist/widget-list.json, copied next to Grist by the build).
  {
    nom: 'galerie des vues personnalisées',
    avant: 'vl.env.GRIST_WIDGET_LIST_URL="https://gristlabs.github.io/grist-widget/manifest.json"',
    apres: 'vl.env.GRIST_WIDGET_LIST_URL=new URL("grist/widget-list.json",self.document.baseURI).href',
  },
];

/** Returns grist-static's main bundle with the patches; throws if one does not apply exactly once. */
export function patcherGrist(source) {
  let s = source;
  for (const p of PATCHES) {
    const n = s.split(p.avant).length - 1;
    if (n !== 1) throw new Error(`grist-static : le correctif « ${p.nom} » ne s'applique pas (${n} occurrence(s)). La version de grist-static a changé : voir scripts/patch-grist.mjs.`);
    s = s.replace(p.avant, p.apres);
  }
  return s;
}
