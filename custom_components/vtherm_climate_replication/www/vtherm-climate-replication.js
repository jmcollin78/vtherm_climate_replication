var t=["top_tab","tab_page","global_page","global_widget","general_config","thermostat_config","thermostat_widget"],e=[1,2,3,"full"],i=[1,2,3],r=class extends Error{issues;constructor(t){super(`The plugin definition is not valid:\n${t.map(t=>`  ${t.path}: ${t.message}`).join("\n")}`),this.name="UiPluginValidationError",this.issues=t}},s=["top_tab","tab_page","global_page","general_config","thermostat_config"],n=["tab_page","global_page","global_widget","general_config","thermostat_config","thermostat_widget"],o=["first","last","before","after","replace","remove"],a=["order","priority","position","weight"];function d(t){return"object"==typeof t&&null!==t&&!Array.isArray(t)}function c(t){return"string"==typeof t&&""!==t.trim()}function l(t){return"string"==typeof t?JSON.stringify(t):String(t)}function h(t,e,i,r){e in t&&!c(t[e])&&r.push({path:`${i}.${e}`,message:`'${e}' must be a non-empty string, got ${l(t[e])}`})}function u(t,e,i,r,s){c(t[e])||r.push({path:`${i}.${e}`,message:`'${e}' is required: ${s}`})}var p=["general_config","thermostat_config"];function g(t,e,i,r,s){p.includes(t)?void 0!==s&&r.push({path:`${i}.${e}`,message:s}):r.push({path:`${i}.${e}`,message:`'${e}' is only accepted by the contributions of ${p.join(" and ")}`})}var m=["global_widget","thermostat_widget"],f=["columns","rows"];function _(t,r,_,v,y){if(!d(_))return void y.push({path:v,message:"A contribution must be an object"});const b=`${t}.`,$=_.id;c($)?$.startsWith(b)&&$.length!==b.length||y.push({path:`${v}.id`,message:`The identifier ${l($)} must start with the identifier of the plugin and a dot, followed by a name (${b}<name>)`}):y.push({path:`${v}.id`,message:"'id' is required and must be a non-empty string"});for(const e of a)e in _&&y.push({path:`${v}.${e}`,message:"A numeric order is not supported, declare the position with 'placement'"});let w=!1;return"placement"in _&&(!function(t,e,i){if(!d(t))return i.push({path:e,message:"The placement must be an object with one form: first, last, before, after, replace or remove"}),!1;const r=Object.keys(t),s=r.filter(t=>!o.includes(t));for(const d of s)i.push({path:`${e}.${d}`,message:`Unknown placement form '${d}', expected one of ${o.join(", ")}. A numeric order is not supported`});const n=r.filter(t=>o.includes(t));if(1!==n.length)return i.push({path:e,message:`A placement has exactly one form, found ${0===n.length?"none":n.join(" and ")}`}),!1;const a=n[0],h=t[a];"first"!==a&&"last"!==a||!0===h?"first"===a||"last"===a||c(h)?s.length:i.push({path:`${e}.${a}`,message:`The value of '${a}' must be the identifier of a contribution, got ${l(h)}`}):i.push({path:`${e}.${a}`,message:`The value of '${a}' must be true, got ${l(h)}`})}(_.placement,`${v}.placement`,y),w=d(_.placement)&&"remove"in _.placement),"on_missing"in _&&"last"!==_.on_missing&&"skip"!==_.on_missing&&y.push({path:`${v}.on_missing`,message:`'on_missing' must be "last" or "skip", got ${l(_.on_missing)}`}),"visible"in _&&"function"!=typeof _.visible&&y.push({path:`${v}.visible`,message:"'visible' must be a function"}),w||(s.includes(r)&&u(_,"title",v,y,"the key of the title in the translation catalog of the plugin"),n.includes(r)&&u(_,"component",v,y,"the tag name of the custom element"),"tab_page"===r&&u(_,"tab",v,y,"the identifier of the top tab where the entry is shown"),"top_tab"===r&&"zone"in _&&"start"!==_.zone&&"end"!==_.zone&&y.push({path:`${v}.zone`,message:`'zone' must be "start" or "end", got ${l(_.zone)}`}),"save_actions"in _&&function(t,e,i,r){p.includes(t)?"component"!==e&&"dashboard"!==e&&r.push({path:i,message:`'save_actions' must be "component" or "dashboard", got ${l(e)}`}):r.push({path:i,message:`'save_actions' is only accepted by the contributions of ${p.join(" and ")}`})}(r,_.save_actions,`${v}.save_actions`,y),"status"in _&&g(r,"status",v,y,"function"==typeof _.status?void 0:"'status' must be a function"),"feature"in _&&g(r,"feature",v,y,c(_.feature)?void 0:"'feature' must be a non-empty string: the key of the value that turns the feature on"),"size"in _&&function(t,r,s,n){if(m.includes(t))if(d(r)){for(const t of Object.keys(r).filter(t=>!f.includes(t)))n.push({path:`${s}.${t}`,message:`Unknown key '${t}' of 'size', expected ${f.join(" or ")}`});"columns"in r&&!e.includes(r.columns)&&n.push({path:`${s}.columns`,message:`'columns' must be 1, 2, 3 or "full", got ${l(r.columns)}`}),"rows"in r&&!i.includes(r.rows)&&n.push({path:`${s}.rows`,message:`'rows' must be 1, 2 or 3, got ${l(r.rows)}`})}else n.push({path:s,message:`'size' must be an object with 'columns' and 'rows', got ${l(r)}`});else n.push({path:s,message:`'size' is only accepted by the contributions of ${m.join(" and ")}`})}(r,_.size,`${v}.size`,y),h(_,"icon",v,y),h(_,"group",v,y)),c($)?$:void 0}function v(e){const i=function(e){const i=[];if(!d(e))return[{path:"definition",message:"The definition must be an object with an 'id' and 'contributions'"}];const r=e.id;c(r)||i.push({path:"id",message:"'id' is required and must be a non-empty string"});const s=e.translations;d(s)&&d(s.english)||i.push({path:"translations",message:"'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog"});const n=e.contributions;if(!d(n))return i.push({path:"contributions",message:"'contributions' is required and must be an object with the contributions by hook"}),i;for(const[o,a]of Object.entries(n)){if(!t.includes(o)){i.push({path:`contributions.${o}`,message:`Unknown hook '${o}', expected one of ${t.join(", ")}`});continue}if(!Array.isArray(a)){i.push({path:`contributions.${o}`,message:"The contributions of a hook must be a list"});continue}const e=/* @__PURE__ */new Map;a.forEach((t,s)=>{const n=`contributions.${o}[${s}]`,a=_(c(r)?r:"",o,t,n,i);if(void 0!==a){const t=e.get(a);void 0!==t?i.push({path:`${n}.id`,message:`The identifier ${l(a)} is already used by contributions.${o}[${t}]`}):e.set(a,s)}})}return i}(e);if(i.length>0)throw new r(i)}var y=class extends Error{constructor(){super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."),this.name="DashboardNotFoundError"}};function b(t){return t.trim().toLowerCase().replace(/_/g,"-")}function $(t){const e=b(t),i=e.split("-")[0]??e;return[...new Set([e,i,"en"].filter(t=>""!==t))]}function w(t){return"function"==typeof t}function A(t,e,i){return t[new Intl.PluralRules(e).select(i)]??t.other}var x=Object.freeze({deviceId:void 0,entities:Object.freeze([]),climate:void 0,byKey:Object.freeze({})});var E=["sensor","binary_sensor"];function S(t){const e=t.domains??[],i=t.device_classes??[];if(0===i.length)return 0===e.length?void 0:[{domain:[...e]}];const r=t.device_class_domains??E,s=0===e.length?[...r]:e.filter(t=>r.includes(t)),n=e.filter(t=>!r.includes(t));return[...0===s.length?[]:[{domain:s,device_class:[...i]}],...0===n.length?[]:[{domain:n}]]}function C(t,e){return void 0===e?{}:{[t]:e}}var T=globalThis,k=T.ShadowRoot&&(void 0===T.ShadyCSS||T.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,P=Symbol(),O=/* @__PURE__ */new WeakMap,U=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==P)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(k&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=O.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&O.set(e,t))}return t}toString(){return this.cssText}},M=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,r)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[r+1],t[0]);return new U(i,t,P)},N=k?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new U("string"==typeof t?t:t+"",void 0,P))(e)})(t):t,{is:I,defineProperty:j,getOwnPropertyDescriptor:R,getOwnPropertyNames:z,getOwnPropertySymbols:H,getPrototypeOf:L}=Object,D=globalThis,q=D.trustedTypes,B=q?q.emptyScript:"",F=D.reactiveElementPolyfillSupport,V=(t,e)=>t,W={toAttribute(t,e){switch(e){case Boolean:t=t?B:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},K=(t,e)=>!I(t,e),J={attribute:!0,type:String,converter:W,reflect:!1,useDefault:!1,hasChanged:K};Symbol.metadata??=Symbol("metadata"),D.litPropertyMetadata??=/* @__PURE__ */new WeakMap;var Z=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=J){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),r=this.getPropertyDescriptor(t,i,e);void 0!==r&&j(this.prototype,t,r)}}static getPropertyDescriptor(t,e,i){const{get:r,set:s}=R(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:r,set(e){const n=r?.call(this);s?.call(this,e),this.requestUpdate(t,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??J}static _$Ei(){if(this.hasOwnProperty(V("elementProperties")))return;const t=L(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(V("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(V("properties"))){const t=this.properties,e=[...z(t),...H(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=/* @__PURE__ */new Map;for(const[e,i]of this.elementProperties){const t=this._$Eu(e,i);void 0!==t&&this._$Eh.set(t,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(N(t))}else void 0!==t&&e.push(N(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=/* @__PURE__ */new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=/* @__PURE__ */new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=/* @__PURE__ */new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,e)=>{if(k)t.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of e){const e=document.createElement("style"),r=T.litNonce;void 0!==r&&e.setAttribute("nonce",r),e.textContent=i.cssText,t.appendChild(e)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,i);if(void 0!==r&&!0===i.reflect){const s=(void 0!==i.converter?.toAttribute?i.converter:W).toAttribute(e,i.type);this._$Em=t,null==s?this.removeAttribute(r):this.setAttribute(r,s),this._$Em=null}}_$AK(t,e){const i=this.constructor,r=i._$Eh.get(t);if(void 0!==r&&this._$Em!==r){const t=i.getPropertyOptions(r),s="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:W;this._$Em=r;const n=s.fromAttribute(e,t.type);this[r]=n??this._$Ej?.get(r)??n,this._$Em=null}}requestUpdate(t,e,i,r=!1,s){if(void 0!==t){const n=this.constructor;if(!1===r&&(s=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??K)(s,e)||i.useDefault&&i.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:r,wrapped:s},n){i&&!(this._$Ej??=/* @__PURE__ */new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==s||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===r&&this._$Em!==t&&(this._$Eq??=/* @__PURE__ */new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,r=this[e];!0!==t||this._$AL.has(e)||void 0===r||this.C(e,void 0,i,r)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=/* @__PURE__ */new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};Z.elementStyles=[],Z.shadowRootOptions={mode:"open"},Z[V("elementProperties")]=/* @__PURE__ */new Map,Z[V("finalized")]=/* @__PURE__ */new Map,F?.({ReactiveElement:Z}),(D.reactiveElementVersions??=[]).push("2.1.2");var G=globalThis,Q=t=>t,X=G.trustedTypes,Y=X?X.createPolicy("lit-html",{createHTML:t=>t}):void 0,tt="$lit$",et=`lit$${Math.random().toFixed(9).slice(2)}$`,it="?"+et,rt=`<${it}>`,st=document,nt=()=>st.createComment(""),ot=t=>null===t||"object"!=typeof t&&"function"!=typeof t,at=Array.isArray,dt=t=>at(t)||"function"==typeof t?.[Symbol.iterator],ct="[ \t\n\f\r]",lt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ht=/-->/g,ut=/>/g,pt=RegExp(`>|${ct}(?:([^\\s"'>=/]+)(${ct}*=${ct}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),gt=/'/g,mt=/"/g,ft=/^(?:script|style|textarea|title)$/i,_t=t=>(e,...i)=>({_$litType$:t,strings:e,values:i}),vt=_t(1),yt=(_t(2),_t(3),Symbol.for("lit-noChange")),bt=Symbol.for("lit-nothing"),$t=/* @__PURE__ */new WeakMap,wt=st.createTreeWalker(st,129);function At(t,e){if(!at(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==Y?Y.createHTML(e):e}var xt=(t,e)=>{const i=t.length-1,r=[];let s,n=2===e?"<svg>":3===e?"<math>":"",o=lt;for(let a=0;a<i;a++){const e=t[a];let i,d,c=-1,l=0;for(;l<e.length&&(o.lastIndex=l,d=o.exec(e),null!==d);)l=o.lastIndex,o===lt?"!--"===d[1]?o=ht:void 0!==d[1]?o=ut:void 0!==d[2]?(ft.test(d[2])&&(s=RegExp("</"+d[2],"g")),o=pt):void 0!==d[3]&&(o=pt):o===pt?">"===d[0]?(o=s??lt,c=-1):void 0===d[1]?c=-2:(c=o.lastIndex-d[2].length,i=d[1],o=void 0===d[3]?pt:'"'===d[3]?mt:gt):o===mt||o===gt?o=pt:o===ht||o===ut?o=lt:(o=pt,s=void 0);const h=o===pt&&t[a+1].startsWith("/>")?" ":"";n+=o===lt?e+rt:c>=0?(r.push(i),e.slice(0,c)+tt+e.slice(c)+et+h):e+et+(-2===c?a:h)}return[At(t,n+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),r]},Et=class t{constructor({strings:e,_$litType$:i},r){let s;this.parts=[];let n=0,o=0;const a=e.length-1,d=this.parts,[c,l]=xt(e,i);if(this.el=t.createElement(c,r),wt.currentNode=this.el.content,2===i||3===i){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=wt.nextNode())&&d.length<a;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(tt)){const e=l[o++],i=s.getAttribute(t).split(et),r=/([.?@])?(.*)/.exec(e);d.push({type:1,index:n,name:r[2],strings:i,ctor:"."===r[1]?Pt:"?"===r[1]?Ot:"@"===r[1]?Ut:kt}),s.removeAttribute(t)}else t.startsWith(et)&&(d.push({type:6,index:n}),s.removeAttribute(t));if(ft.test(s.tagName)){const t=s.textContent.split(et),e=t.length-1;if(e>0){s.textContent=X?X.emptyScript:"";for(let i=0;i<e;i++)s.append(t[i],nt()),wt.nextNode(),d.push({type:2,index:++n});s.append(t[e],nt())}}}else if(8===s.nodeType)if(s.data===it)d.push({type:2,index:n});else{let t=-1;for(;-1!==(t=s.data.indexOf(et,t+1));)d.push({type:7,index:n}),t+=et.length-1}n++}}static createElement(t,e){const i=st.createElement("template");return i.innerHTML=t,i}};function St(t,e,i=t,r){if(e===yt)return e;let s=void 0!==r?i._$Co?.[r]:i._$Cl;const n=ot(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),void 0===n?s=void 0:(s=new n(t),s._$AT(t,i,r)),void 0!==r?(i._$Co??=[])[r]=s:i._$Cl=s),void 0!==s&&(e=St(t,s._$AS(t,e.values),s,r)),e}var Ct=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,r=(t?.creationScope??st).importNode(e,!0);wt.currentNode=r;let s=wt.nextNode(),n=0,o=0,a=i[0];for(;void 0!==a;){if(n===a.index){let e;2===a.type?e=new Tt(s,s.nextSibling,this,t):1===a.type?e=new a.ctor(s,a.name,a.strings,this,t):6===a.type&&(e=new Mt(s,this,t)),this._$AV.push(e),a=i[++o]}n!==a?.index&&(s=wt.nextNode(),n++)}return wt.currentNode=st,r}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},Tt=class t{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,r){this.type=2,this._$AH=bt,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=St(this,t,e),ot(t)?t===bt||null==t||""===t?(this._$AH!==bt&&this._$AR(),this._$AH=bt):t!==this._$AH&&t!==yt&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):dt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==bt&&ot(this._$AH)?this._$AA.nextSibling.data=t:this.T(st.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,r="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=Et.createElement(At(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(e);else{const t=new Ct(r,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=$t.get(t.strings);return void 0===e&&$t.set(t.strings,e=new Et(t)),e}k(e){at(this._$AH)||(this._$AH=[],this._$AR());const i=this._$AH;let r,s=0;for(const n of e)s===i.length?i.push(r=new t(this.O(nt()),this.O(nt()),this,this.options)):r=i[s],r._$AI(n),s++;s<i.length&&(this._$AR(r&&r._$AB.nextSibling,s),i.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=Q(t).nextSibling;Q(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}},kt=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,r,s){this.type=1,this._$AH=bt,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=s,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(/* @__PURE__ */new String),this.strings=i):this._$AH=bt}_$AI(t,e=this,i,r){const s=this.strings;let n=!1;if(void 0===s)t=St(this,t,e,0),n=!ot(t)||t!==this._$AH&&t!==yt,n&&(this._$AH=t);else{const r=t;let o,a;for(t=s[0],o=0;o<s.length-1;o++)a=St(this,r[i+o],e,o),a===yt&&(a=this._$AH[o]),n||=!ot(a)||a!==this._$AH[o],a===bt?t=bt:t!==bt&&(t+=(a??"")+s[o+1]),this._$AH[o]=a}n&&!r&&this.j(t)}j(t){t===bt?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Pt=class extends kt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===bt?void 0:t}},Ot=class extends kt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==bt)}},Ut=class extends kt{constructor(t,e,i,r,s){super(t,e,i,r,s),this.type=5}_$AI(t,e=this){if((t=St(this,t,e,0)??bt)===yt)return;const i=this._$AH,r=t===bt&&i!==bt||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,s=t!==bt&&(i===bt||r);r&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Mt=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){St(this,t)}},Nt={M:tt,P:et,A:it,C:1,L:xt,R:Ct,D:dt,V:St,I:Tt,H:kt,N:Ot,U:Ut,B:Pt,F:Mt};(0,G.litHtmlPolyfillSupport)?.(Et,Tt),(G.litHtmlVersions??=[]).push("3.3.3");var It=globalThis,jt=class extends Z{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const r=i?.renderBefore??e;let s=r._$litPart$;if(void 0===s){const t=i?.renderBefore??null;r._$litPart$=s=new Tt(e.insertBefore(nt(),t),t,void 0,i??{})}return s._$AI(t),s})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return yt}};jt._$litElement$=!0,jt.finalized=!0,It.litElementHydrateSupport?.({LitElement:jt}),(0,It.litElementPolyfillSupport)?.({LitElement:jt}),(It.litElementVersions??=[]).push("4.2.2");var Rt={"common.missing":"—","widget.title":"Replications","widget.source":"Source thermostat","widget.target":"Target thermostat","widget.physicalMode":"Source mode","widget.physicalPreset":"Source preset","widget.targetMode":"Target mode","widget.targetPreset":"Target preset","widget.setpoint":"Setpoint","widget.temperature":"Current temperature","widget.enabled":"Replication","widget.on":"Enabled","widget.off":"Disabled","widget.unavailable":"The thermostat entities are not available yet.","contribution.card.title":"Climate replication","overview.title":"Replications","overview.empty":"No replication is configured yet.","overview.unavailable":"The replications are not readable yet: the devices of Home Assistant are not available.","card.loading":"Reading the replication…","card.empty":"No replication writes to this thermostat.","card.replication":"Replication {name}","card.enabled":"Replication","card.physical":"Source thermostat","card.physicalFrozen":"The source thermostat cannot be changed once the replication exists.","card.target":"Target thermostat","card.targetSaved":"The target thermostat was changed.","card.enabledDone":"The replication is enabled.","card.disabledDone":"The replication is disabled.","card.confirm":"Change the target thermostat to {target}? The replication stops writing to the current target.","card.confirmAction":"Change the target","card.cancel":"Cancel","card.retry":"Retry","card.readOnly":"Only an administrator can change a replication.","error.same_climate":"The target must differ from the source thermostat.","error.target_in_use":"Another replication already writes to this thermostat.","error.no_entry":"This replication no longer exists.","error.unknown_entity":"This entity does not exist.","error.unknown":"The change was refused.","mode.off":"Off","mode.heat":"Heat","mode.cool":"Cool","mode.heat_cool":"Heat and cool","mode.auto":"Auto","mode.dry":"Dry","mode.fan_only":"Fan only","preset.none":"None","preset.frost":"Frost protect","preset.eco":"Eco","preset.comfort":"Comfort","preset.boost":"Boost","preset.safety":"Safety","preset.power":"Power","preset.activity":"Activity","preset.ac":" (AC)","preset.away":" (away)"},zt=function(t,e={}){const i=/* @__PURE__ */new Map([["en",t]]),r=/* @__PURE__ */new Map;for(const[c,l]of Object.entries(e))w(l)?r.set(b(c),l):i.set(b(c),l);const s=[],n=/* @__PURE__ */new Set;let o="en";const a=t=>{const e=`${t.code}|${t.language}|${t.key}|${t.detail??""}`;n.has(e)||(n.add(e),s.push(t))},d=(t,e,r={})=>{const s=$(t);for(const n of s){const o=i.get(n)?.[e];if(void 0===o)continue;let d;if("en"===n&&s.some(t=>"en"!==t&&i.has(t))&&a({code:"fallback",language:t,key:e}),"string"==typeof o)d=o;else{const i=r.count;"number"!=typeof i&&a({code:"missing_param",language:t,key:e,detail:"count"}),d=A(o,n,"number"==typeof i?i:NaN)}return d.replace(/\{(\w+)\}/g,(i,s)=>{const n=r[s];return void 0===n?(a({code:"missing_param",language:t,key:e,detail:s}),i):String(n)})}return a({code:"missing_key",language:t,key:e}),e};return{english:t,catalogs:e,t:(t,e)=>d(o,t,e),get language(){return o},async setLanguage(t){o=t,await Promise.all($(t).filter(t=>r.has(t)&&!i.has(t)).map(async t=>{try{const e=await r.get(t)();i.set(t,function(t){const e=Object.keys(t),i=t.default,r="[object Module]"===Object.prototype.toString.call(t)&&"default"in t,s=1===e.length&&"default"===e[0]&&"object"==typeof i&&null!==i&&"string"!=typeof i.other;return r||s?i:t}(e))}catch(e){r.delete(t),a({code:"load_failed",language:t,key:"",detail:e instanceof Error?e.message:String(e)})}}))},resolve:d,get warnings(){return s}}}(Rt,{fr:{"common.missing":"—","widget.title":"Réplications","widget.source":"Thermostat physique","widget.target":"Thermostat cible","widget.physicalMode":"Mode physique","widget.physicalPreset":"Préréglage physique","widget.targetMode":"Mode cible","widget.targetPreset":"Préréglage cible","widget.setpoint":"Consigne","widget.temperature":"Température courante","widget.enabled":"Réplication","widget.on":"Activée","widget.off":"Désactivée","widget.unavailable":"Les entités du thermostat ne sont pas encore disponibles.","contribution.card.title":"Réplication de climat","overview.title":"Réplications","overview.empty":"Aucune réplication n'est encore configurée.","overview.unavailable":"Les réplications ne sont pas encore lisibles : les appareils de Home Assistant ne sont pas disponibles.","card.loading":"Lecture de la réplication…","card.empty":"Aucune réplication n'écrit vers ce thermostat.","card.replication":"Réplication {name}","card.enabled":"Réplication","card.physical":"Thermostat source","card.physicalFrozen":"Le thermostat source ne peut plus être changé une fois la réplication créée.","card.target":"Thermostat cible","card.targetSaved":"Le thermostat cible a été changé.","card.enabledDone":"La réplication est activée.","card.disabledDone":"La réplication est désactivée.","card.confirm":"Changer le thermostat cible pour {target} ? La réplication cessera d'écrire vers la cible actuelle.","card.confirmAction":"Changer la cible","card.cancel":"Annuler","card.retry":"Réessayer","card.readOnly":"Seul un administrateur peut modifier une réplication.","error.same_climate":"La cible doit être différente du thermostat source.","error.target_in_use":"Une autre réplication écrit déjà vers ce thermostat.","error.no_entry":"Cette réplication n'existe plus.","error.unknown_entity":"Cette entité n'existe pas.","error.unknown":"Le changement a été refusé.","mode.off":"Arrêté","mode.heat":"Chauffage","mode.cool":"Climatisation","mode.heat_cool":"Chauffage et climatisation","mode.auto":"Auto","mode.dry":"Déshumidification","mode.fan_only":"Ventilation seule","preset.none":"Aucun","preset.frost":"Hors-gel","preset.eco":"Eco","preset.comfort":"Confort","preset.boost":"Renforcé","preset.safety":"Sécurité","preset.power":"Délestage","preset.activity":"Activité","preset.ac":" (clim)","preset.away":" (absence)"}}),Ht=zt.t;function Lt(t){return Object.hasOwn(Rt,t)}function Dt(t){return Lt(t)?Ht(t):void 0}function qt(t,e){return Lt(t)?Ht(t):Ht(e)}var Bt=class extends jt{static{this.properties={hass:{attribute:!1},narrow:{attribute:!1,type:Boolean}}}constructor(){super(),this.narrow=!1}connectedCallback(){super.connectedCallback(),this._syncLanguage()}updated(t){super.updated(t),t.has("hass")&&this._syncLanguage()}_syncLanguage(){const t=this.hass?.language;void 0!==t&&t!==zt.language&&zt.setLanguage(t).then(()=>{this.requestUpdate()})}};function Ft(t){if("object"!=typeof t||null===t)return;const e=t,i=e.code;if("string"==typeof i&&""!==i)return i;const r=e.data;if("object"==typeof r&&null!==r){const t=r.code;if("string"==typeof t&&""!==t)return t}}var Vt=["unavailable","unknown"];function Wt(t,e){try{return function(t,e){const i=t.devices,r=t.entities;if(void 0===i||void 0===r||"string"!=typeof e||""===e)return x;const s=Object.values(i).find(t=>(t.identifiers??[]).some(t=>"versatile_thermostat"===t[0]&&t[1]===e));if(void 0===s)return x;const n=[],o={};let a;for(const d of Object.values(r)){if(d.device_id!==s.id)continue;const t=d.entity_id.slice(0,Math.max(0,d.entity_id.indexOf("."))),e="string"==typeof d.translation_key&&""!==d.translation_key?d.translation_key:void 0;n.push({entityId:d.entity_id,domain:t,translationKey:e,platform:d.platform}),void 0===e||e in o||(o[e]=d.entity_id),"climate"===t&&void 0===a&&(a=d.entity_id)}return{deviceId:s.id,entities:n,climate:a,byKey:o}}(t,e)}catch{return{deviceId:void 0,entities:[],climate:void 0,byKey:{}}}}function Kt(t){return{entityId:t,available:!1,mode:void 0,preset:void 0,setpoint:void 0,temperature:void 0,unit:void 0}}function Jt(t,e){if(void 0===e||""===e)return Kt(e??"");const i=t.states[e];if(void 0===i||Vt.includes(i.state))return Kt(e);const r=i.attributes;return{entityId:e,available:!0,mode:i.state,preset:ne(r,"preset"),setpoint:se(r,"temperature"),temperature:se(r,"current_temperature"),unit:ne(r,"temperature_unit")??t.config?.unit_system?.temperature}}function Zt(t){if(void 0!==t)return"on"===t.state||"off"!==t.state&&void 0}function Gt(t){for(const e of t??[])if("vtherm_climate_replication"===e[0]&&""!==e[1])return e[1]}function Qt(t,e,i){const r=t.entities;if(void 0===r)return;const s=`${i}.`;let n;for(const o of Object.values(r))if(o.device_id===e&&o.entity_id.startsWith(s)){if("replication"===o.translation_key)return o.entity_id;void 0===n&&(n=o.entity_id)}return n}function Xt(t,e){return Qt(t,e,"sensor")}function Yt(t,e){return Qt(t,e,"switch")}function te(t,e,i,r){if("string"==typeof e&&""!==e)return e;const s=void 0===i?void 0:t.states[i]?.attributes.friendly_name;return"string"==typeof s&&""!==s?s:r}function ee(t){const e=t.devices;if(void 0===e||void 0===t.entities)return;const i=[];for(const r of Object.values(e)){const e=Gt(r.identifiers);if(void 0===e)continue;const s=Xt(t,r.id),n=void 0===s?void 0:t.states[s];i.push({entryId:e,name:te(t,r.name,s,e),sensor:s,switch:Yt(t,r.id),physicalClimate:ne(n?.attributes,"physical_climate"),targetClimate:ne(n?.attributes,"target_climate"),enabled:Zt(n)})}return i.sort((e,i)=>e.name.localeCompare(i.name,t.language))}function ie(t,e){if(""===e)return[];const i=function(t,e){return Wt(t,e).climate}(t,e);return void 0===i?[]:(ee(t)??[]).filter(t=>t.targetClimate===i)}function re(t,e){return ie(t,e).length>0}function se(t,e){const i=t?.[e];return"number"==typeof i&&Number.isFinite(i)?i:"string"==typeof i&&function(t){if(void 0===t)return!1;const e=t.trim();return""!==e&&Number.isFinite(Number(e))}(i)?Number(i):void 0}function ne(t,e){const i=t?.[e];if("string"==typeof i&&""!==i)return i}var oe="error.unknown",ae="target_climate",de=function(t){switch(t.type){case"boolean":return{boolean:{}};case"number":case"integer":return{number:{...C("min",t.min),...C("max",t.max),step:t.step??("integer"===t.type?1:"any"),mode:"box",...C("unit_of_measurement",t.unit)}};case"text":return{text:!0===t.multiline?{multiline:!0}:{}};case"text_list":return{text:{multiple:!0}};case"entity":return{entity:{...C("filter",S(t))}};case"entity_list":return{entity:{multiple:!0,reorder:t.reorder??!0,...C("filter",S(t))}};case"select":return{select:{options:t.options.map(t=>({value:t.value,label:t.label})),mode:t.mode??"dropdown"}};case"duration":return{duration:{}};case"time":return{time:{}};case"template":return{template:{}}}}({type:"entity",key:ae,domains:["climate"],required:!0}),ce=class extends Bt{static{this.styles=M`
    /* The section sits where a native configuration section sits. The dashboard
       adds no frame around a plugin's contribution, so this element draws the
       padding a native section draws around its card. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    /* The frame is a ha-card, as in the native sections of the dashboard: the
       background, the border and the rounded corners are read from the tokens
       the dashboard gives its own cards, so a theme change reaches the section
       and the frame stays the frame of the tabs around it. The width is the one
       of a native section, up to a width that stays readable. A version of Home
       Assistant without ha-card still renders the content, only without the
       frame. */
    ha-card {
      display: block;
      max-width: 1240px;
      background: var(--ha-card-background, var(--card-background-color));
      border-width: var(--ha-card-border-width, 1px);
      border-style: solid;
      border-color: var(--ha-card-border-color, var(--divider-color));
      border-radius: var(--ha-card-border-radius, 8px);
    }
    h2 {
      font-size: 1.125rem;
      font-weight: 500;
      margin: 0 0 4px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 16px 0 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    h3:first-of-type {
      margin-top: 0;
    }
    p {
      margin: 0 0 12px;
      color: var(--secondary-text-color);
    }
    .value {
      margin: 0 0 4px;
      color: var(--primary-text-color);
      overflow-wrap: anywhere;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    .row ha-switch {
      flex: none;
    }
    .field {
      margin-bottom: 12px;
      min-width: 0;
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin: 4px 0 0;
    }
    .notice {
      border-radius: var(--ha-card-border-radius, 8px);
      padding: 8px 12px;
      margin: 12px 0;
      font-size: 0.875rem;
    }
    .notice.success {
      color: var(--success-color, var(--primary-color));
      border: 1px solid var(--success-color, var(--primary-color));
    }
    .notice.error {
      color: var(--error-color);
      border: 1px solid var(--error-color);
    }
    /* The separator only shows between two replications: a single one draws no
       line under itself. */
    .replication + .replication {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      margin-top: 16px;
      padding-top: 16px;
    }
    .card-content {
      padding: 16px;
    }
    .card-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 16px 16px;
    }
  `}static{this.properties={...Bt.properties,thermostatId:{attribute:!1,type:String}}}constructor(){super(),this._states=[],this._loaded=!1,this._reading=!1,this._busy=!1,this._loadIfNeeded=async()=>{void 0===this.hass||this._reading||this._loadedThermostatId!==this.thermostatId&&await this._load()},this._load=async()=>{const t=this.hass;void 0!==t&&(this._reading=!0,this._loadError=void 0,this._states=ie(t,this.thermostatId).map(t=>({replication:t,payload:void 0,value:"",errors:{},notice:void 0,pending:void 0})),this.requestUpdate(),await Promise.all(this._states.map(async e=>{try{const i=await async function(t,e){return t.callWS({type:"vtherm_climate_replication/target/get",entry_id:e})}(t,e.replication.entryId);e.payload=i,e.value=i.target_climate}catch(i){this._loadError=qt(`error.${Ft(i)??""}`,oe)}this.requestUpdate()})),this._reading=!1,this._loaded=!0,this._loadedThermostatId=this.thermostatId,this.requestUpdate())},this._onEnabledChanged=(t,e)=>{e.stopPropagation();const i=!0===e.target.checked;this._setEnabled(t,i)},this._setEnabled=async(t,e)=>{const i=this.hass,r=t.replication.switch;if(void 0!==i&&void 0!==r&&!this._disabled){this._busy=!0,t.notice=void 0,this.requestUpdate();try{await i.callService("switch",e?"turn_on":"turn_off",{entity_id:r}),t.notice={kind:"success",text:Ht(e?"card.enabledDone":"card.disabledDone")}}catch(s){t.notice={kind:"error",text:qt(`error.${Ft(s)??""}`,oe)}}finally{this._busy=!1,this.requestUpdate()}}},this._onTargetChanged=(t,e,i)=>{i.stopPropagation(),this._states[e]=t;const r=i.detail.value;if("string"==typeof r&&""!==r){if(r===t.payload?.target_climate)return t.value=r,t.pending=void 0,t.errors={},void this.requestUpdate();t.value=r,t.errors={},t.notice=void 0,t.pending=r,this.requestUpdate()}},this._cancelPending=t=>{t.pending=void 0,t.value=t.payload?.target_climate??"",this.requestUpdate()},this._confirmTarget=async(t,e)=>{const i=this.hass,r=t.pending,s=t.replication.entryId;if(void 0!==i&&void 0!==r&&!this._disabled){this._busy=!0,t.notice=void 0,this.requestUpdate();try{const n=await async function(t,e,i){return t.callWS({type:"vtherm_climate_replication/target/save",entry_id:e,target_climate:i})}(i,s,r);t.payload=n,this._states[e]=t,n.saved?(t.errors={},t.pending=void 0,t.value=n.target_climate,t.notice={kind:"success",text:Ht("card.targetSaved")}):(t.pending=void 0,t.errors=n.errors)}catch(n){t.notice={kind:"error",text:qt(`error.${Ft(n)??""}`,oe)}}finally{this._busy=!1,this.requestUpdate()}}},this.thermostatId=""}connectedCallback(){super.connectedCallback(),this._loadIfNeeded()}updated(){this._loadIfNeeded()}get _isAdmin(){return!0===this.hass?.user?.is_admin}get _disabled(){return this._busy||!this._isAdmin}render(){return void 0===this.hass?bt:vt`<ha-card>
      <div class="card-content">${this._renderBody()}</div>
      ${this._renderActions()}
    </ha-card>`}_renderBody(){const t=vt`<h2>${Ht("contribution.card.title")}</h2>`;return void 0!==this._loadError?vt`${t}<p class="error">${this._loadError}</p>`:this._loaded?0===this._states.length?vt`${t}<p>${Ht("card.empty")}</p>`:vt`${t}
      ${this._states.map((t,e)=>this._renderState(t,e))}`:vt`${t}<p>${Ht("card.loading")}</p>`}_renderState(t,e){const i=this._states.length>1?vt`<h3>${Ht("card.replication",{name:t.replication.name})}</h3>`:bt;return vt`<div class="replication" data-index=${e}>
      ${i} ${this._renderNotice(t)} ${this._renderEnabled(t)}
      ${this._renderPhysical(t)} ${this._renderTarget(t,e)}
      ${this._renderConfirmation(t)}
    </div>`}_renderNotice(t){const e=t.notice;return void 0===e?bt:vt`<div class="notice ${e.kind}">${e.text}</div>`}_renderEnabled(t){const e=this.hass,i=t.replication.switch,r="on"===(void 0===i?void 0:e?.states[i])?.state;return vt`<h3>${Ht("card.enabled")}</h3>
      <div class="row">
        <ha-switch
          .checked=${r}
          .disabled=${this._disabled||void 0===i}
          @change=${e=>this._onEnabledChanged(t,e)}
        ></ha-switch>
        <span>${Ht(r?"widget.on":"widget.off")}</span>
      </div>
      ${this._isAdmin?bt:vt`<p class="error">${Ht("card.readOnly")}</p>`}`}_renderPhysical(t){const e=t.payload?.physical_climate??"";return vt`<h3>${Ht("card.physical")}</h3>
      <p class="value">${""===e?Ht("common.missing"):e}</p>
      <p>${Ht("card.physicalFrozen")}</p>`}_renderTarget(t,e){const i=t.errors[ae];return vt`<div class="field">
      <ha-selector
        .hass=${this.hass}
        .label=${Ht("card.target")}
        .value=${t.value}
        .selector=${de}
        .disabled=${this._disabled}
        @value-changed=${i=>this._onTargetChanged(t,e,i)}
      ></ha-selector>
      ${void 0===i?bt:vt`<div class="error">
            ${qt(`error.${i}`,oe)}
          </div>`}
    </div>`}_renderConfirmation(t){const e=t.pending;if(void 0===e)return bt;const i=this._nameOf(e);return vt`<div class="notice error">
      ${Ht("card.confirm",{target:i})}
    </div>`}_nameOf(t){const e=(this.hass?.states[t])?.attributes.friendly_name;return"string"==typeof e&&""!==e?e:t}_renderActions(){if(void 0!==this._loadError)return vt`<div class="card-actions">
        <button class="primary" @click=${this._load}>${Ht("card.retry")}</button>
      </div>`;const t=this._states.map((t,e)=>({state:t,index:e})).filter(t=>void 0!==t.state.pending);return 0===t.length?vt`<div class="card-actions"></div>`:vt`<div class="card-actions">
      ${t.map(t=>vt`<button @click=${()=>this._cancelPending(t.state)}>
            ${Ht("card.cancel")}
          </button>
          <button
            class="primary"
            ?disabled=${this._busy||!this._isAdmin}
            @click=${()=>this._confirmTarget(t.state,t.index)}
          >
            ${Ht("card.confirmAction")}
          </button>`)}
    </div>`}},le=1,he=3,ue=4,pe=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}},{I:ge}=Nt,me={},fe=(t=>(...e)=>({_$litDirective$:t,values:e}))(class extends pe{constructor(t){if(super(t),t.type!==he&&t.type!==le&&t.type!==ue)throw Error("The `live` directive is not allowed on child or event bindings");if(!(t=>void 0===t.strings)(t))throw Error("`live` bindings can only contain a single expression")}render(t){return t}update(t,[e]){if(e===yt||e===bt)return e;const i=t.element,r=t.name;if(t.type===he){if(e===i[r])return yt}else if(t.type===ue){if(!!e===i.hasAttribute(r))return yt}else if(t.type===le&&i.getAttribute(r)===e+"")return yt;return((t,e=me)=>{t._$AH=e})(t),e}});function _e(){return Ht("common.missing")}function ve(t,e,i=1){if(!function(t){return"number"==typeof t&&Number.isFinite(t)}(t))return _e();try{return new Intl.NumberFormat(e.locale?.language??e.language,{maximumFractionDigits:i}).format(t)}catch{return String(t)}}function ye(t,e,i){const r=ve(t,e,1);return r===_e()?r:"string"==typeof i&&""!==i?`${r} ${i}`:r}function be(t){return void 0===t?_e():Dt(`mode.${t}`)??t}function $e(t){if(void 0===t)return _e();const e=t.split("_");let i="";for(;e.length>1;){const t=e[e.length-1],r=void 0===t?void 0:Dt(`preset.${t}`);if(void 0===r)break;i=`${r}${i}`,e.pop()}const r=e.join("_");return`${Dt(`preset.${r}`)??r}${i}`}var we,Ae=class extends Bt{constructor(...t){super(...t),this._pending=/* @__PURE__ */new Set,this._errors=/* @__PURE__ */new Map,this._onEnabledChanged=(t,e)=>{e.stopPropagation();const i=!0===e.target.checked;this._setEnabled(t,i)},this._setEnabled=async(t,e)=>{const i=this.hass,r=t.switch;if(void 0===i||void 0===r||!this._isAdmin)return;const s=t.entryId;if(!this._pending.has(s)){this._pending.add(s),this._errors.delete(s),this.requestUpdate();try{await i.callService("switch",e?"turn_on":"turn_off",{entity_id:r})}catch(n){this._errors.set(s,qt(`error.${Ft(n)??""}`,"error.unknown"))}finally{this._pending.delete(s),this.requestUpdate()}}}}static{this.styles=M`
    /* No ha-card rule here, on purpose: the dashboard draws the card around a
       widget, and a card drawn inside it would nest one frame in another. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1rem;
      font-weight: 500;
      margin: 0 0 8px;
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
    /* The seven columns of the table do not fit a phone: the table scrolls
       inside this box, so the Overview page itself never gains a wide scrollbar. */
    .table {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      padding: 8px;
      text-align: left;
      vertical-align: middle;
      white-space: nowrap;
    }
    thead th {
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    /* The separator only shows between two rows: a single replication draws no
       line under itself. */
    tbody tr + tr td {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    td.missing {
      color: var(--secondary-text-color);
    }
    /* On a narrow screen the seven columns of a row no longer fit side by side:
       the table stops being a table and each row becomes a block of labelled
       values, so nothing overflows and nothing is hidden. */
    .narrow table,
    .narrow thead,
    .narrow tbody,
    .narrow tr,
    .narrow th,
    .narrow td {
      display: block;
    }
    .narrow thead {
      /* The header is repeated in front of every value instead. */
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .narrow tbody tr {
      padding: 8px 0;
    }
    .narrow tbody tr + tr {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    .narrow tbody tr + tr td {
      border-top: none;
    }
    .narrow td {
      display: grid;
      grid-template-columns: minmax(8rem, 40%) 1fr;
      gap: 8px;
      padding: 4px 0;
      white-space: normal;
    }
    .narrow td::before {
      content: attr(data-label);
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
    }
    td.enabled ha-switch {
      vertical-align: middle;
      margin-right: 8px;
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin-top: 4px;
      white-space: normal;
    }
  `}get _isAdmin(){return!0===this.hass?.user?.is_admin}render(){const t=this.hass;return void 0===t?bt:vt`<h2>${Ht("overview.title")}</h2>
      ${this._body(t)}`}_body(t){const e=ee(t);if(void 0===e)return this._notice(Ht("overview.unavailable"));if(0===e.length)return this._notice(Ht("overview.empty"));const i=this._isAdmin?bt:vt`<p class="error">${Ht("card.readOnly")}</p>`;return vt`${i}
      <div class="table${this.narrow?" narrow":""}">
        <table>
          <thead>
            <tr>
              <th>${Ht("widget.source")}</th>
              <th>${Ht("widget.target")}</th>
              <th>${Ht("widget.setpoint")}</th>
              <th>${Ht("widget.temperature")}</th>
              <th>${Ht("widget.physicalMode")}</th>
              <th>${Ht("widget.targetMode")}</th>
              <th>${Ht("widget.enabled")}</th>
            </tr>
          </thead>
          <tbody>
            ${e.map(e=>this._row(t,e))}
          </tbody>
        </table>
      </div>`}_notice(t){return vt`<p>${t}</p>`}_row(t,e){const i=Jt(t,e.physicalClimate),r=Jt(t,e.targetClimate);return vt`<tr data-entry-id=${e.entryId}>
      ${this._labelCell(t,i,"widget.source")}
      ${this._labelCell(t,r,"widget.target")}
      ${this._valueCell(r,ye(r.setpoint,t,r.unit),"widget.setpoint")}
      ${this._valueCell(r,ye(r.temperature,t,r.unit),"widget.temperature")}
      ${this._valueCell(i,be(i.mode),"widget.physicalMode")}
      ${this._valueCell(r,be(r.mode),"widget.targetMode")}
      ${this._enabledCell(t,e)}
    </tr>`}_labelCell(t,e,i){return this._cell(this._label(t,e),i,e.available)}_valueCell(t,e,i){return this._cell(t.available?e:_e(),i,t.available)}_cell(t,e,i){return vt`<td
      data-label=${Ht(e)}
      class=${i?bt:"missing"}
    >
      ${t}
    </td>`}_label(t,e){if(""===e.entityId)return _e();const i=t.states[e.entityId]?.attributes.friendly_name;return"string"==typeof i&&""!==i?i:e.entityId}_enabledCell(t,e){const i=e.switch,r=void 0!==i&&"on"===t.states[i]?.state,s=this._errors.get(e.entryId);return vt`<td class="enabled" data-label=${Ht("widget.enabled")}>
      <ha-switch
        .checked=${fe(r)}
        .disabled=${!this._isAdmin||void 0===i||this._pending.has(e.entryId)}
        @change=${t=>this._onEnabledChanged(e,t)}
      ></ha-switch>
      <span>${Ht(r?"widget.on":"widget.off")}</span>
      ${void 0===s?bt:vt`<div class="error">${s}</div>`}
    </td>`}},xe="vtherm_climate_replication",Ee="vtherm-replication-widget",Se="vtherm-replication-config",Ce="vtherm-replication-overview";function Te(t,e){void 0===customElements.get(t)&&customElements.define(t,e)}Te(Ee,class extends Bt{static{this.properties={...Bt.properties,thermostatId:{attribute:!1,type:String}}}constructor(){super(),this.thermostatId=""}static{this.styles=M`
    /* The dashboard draws the card around a widget: this element only adds the
       padding of that card, so that the title of the widget sits at the same
       distance from the border as the title of a native one. No border and no
       <ha-card> of its own, so that contributions sit side by side. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1rem;
      font-weight: 500;
      margin: 0 0 8px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 12px 0 4px;
    }
    h3:first-of-type {
      margin-top: 0;
    }
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 4px 12px;
      margin: 0;
    }
    /* On a narrow screen the label and its value stack, so that a long entity
       name never pushes the value out of the width of the card. */
    dl.narrow {
      grid-template-columns: 1fr;
      gap: 0;
    }
    dl.narrow dt {
      margin-top: 4px;
    }
    dl.narrow dd {
      text-align: left;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      text-align: right;
      overflow-wrap: anywhere;
    }
    dd.missing {
      color: var(--secondary-text-color);
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
  `}render(){const t=this.hass;if(void 0===t||""===this.thermostatId)return vt``;if(void 0===ee(t))return this._notice(Ht("widget.unavailable"));const e=ie(t,this.thermostatId);return 0===e.length?this._notice(Ht("widget.unavailable")):vt`
      <h2>${Ht("widget.title")}</h2>
      ${e.map(e=>this._replication(t,e))}
    `}_notice(t){return vt`<p>${t}</p>`}_replication(t,e){const i=Jt(t,e.physicalClimate),r=Jt(t,e.targetClimate);return vt`
      <h3>${e.name}</h3>
      <dl class=${this.narrow?"narrow":bt}>
        ${this._entry(Ht("widget.source"),this._climateLabel(t,i))}
        ${this._entry(Ht("widget.target"),this._climateLabel(t,r))}
        ${this._entry(Ht("widget.physicalMode"),this._available(i,be(i.mode)))}
        ${this._entry(Ht("widget.physicalPreset"),this._available(i,$e(i.preset)))}
        ${this._entry(Ht("widget.targetMode"),this._available(r,be(r.mode)))}
        ${this._entry(Ht("widget.targetPreset"),this._available(r,$e(r.preset)))}
        ${this._entry(Ht("widget.setpoint"),this._available(r,ye(r.setpoint,t,r.unit)))}
        ${this._entry(Ht("widget.temperature"),this._available(r,ye(r.temperature,t,r.unit)))}
        ${this._entry(Ht("widget.enabled"),(s=e.enabled,void 0===s?_e():Ht(s?"widget.on":"widget.off")))}
      </dl>
    `;var s}_climateLabel(t,e){if(""===e.entityId)return _e();const i=t.states[e.entityId]?.attributes.friendly_name;return"string"==typeof i&&""!==i?i:e.entityId}_available(t,e){return t.available?e:_e()}_entry(t,e){return vt`<dt>${t}</dt><dd class=${e===_e()?"missing":bt}>${e}</dd>`}}),Te(Se,ce),Te(Ce,Ae),v(we={id:xe,translations:zt,contributions:{global_widget:[{id:`${xe}.widget.overview`,component:Ce,size:{columns:"full"},placement:{last:!0}}],thermostat_widget:[{id:`${xe}.widget.replications`,component:Ee,size:{columns:1,rows:2},placement:{last:!0},visible:({hass:t,thermostatId:e})=>re(t,e)}],thermostat_config:[{id:`${xe}.config.replications`,title:"contribution.card.title",icon:"mdi:content-copy",group:"core:features",component:Se,placement:{last:!0},save_actions:"component",visible:({hass:t,thermostatId:e})=>re(t,e)}]}}),function(){const t=globalThis.VThermUiPluginRegistry;if(void 0===t)throw new y;return t}().register(we);