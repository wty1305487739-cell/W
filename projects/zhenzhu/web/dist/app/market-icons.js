(function(){
'use strict';
const original=window.SketchArt.icon;
const names=new Set(["food", "shopping", "transport", "homeBill", "leaf", "ledger", "wallet", "salary", "refund", "bank", "home", "settings", "family"]);
window.SketchArt.icon=function(name,size=40){
 if(!names.has(name))return original(name,size);
 return '<img class="illustrated-icon fluent-icon illustrated-icon--'+name+'" src="vendor/fluent/'+name+'.svg" width="'+size+'" height="'+size+'" alt="" aria-hidden="true" draggable="false">';
};
}());
